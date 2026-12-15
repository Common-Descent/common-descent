-- =============================================================================
-- Common Descent — initial schema
--
-- Commerce:   products, waitlist, orders
-- Analytics:  visitors, sessions, page_views (with dwell time), events
-- Admin:      admins + security-definer reporting functions gated by is_admin()
--
-- Write paths (ingest, join_waitlist, variant_stats) are callable ONLY by the
-- service_role key, from the Next.js server. The browser never writes directly.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- Clamp client-supplied timestamps to within 15 minutes of server time.
create or replace function public._clamp_ts(p text) returns timestamptz
language plpgsql stable as $$
declare
  t timestamptz;
begin
  if p is null then
    return now();
  end if;
  begin
    t := p::timestamptz;
  exception when others then
    return now();
  end;
  if abs(extract(epoch from (t - now()))) > 900 then
    return now();
  end if;
  return t;
end $$;

-- ---------------------------------------------------------------------------
-- Admins
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------------
-- Products (commerce fields; rich editorial content lives in the codebase)
-- ---------------------------------------------------------------------------
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  style_code      text not null unique,
  name            text not null,
  colorway        text not null,
  price_cents     integer not null check (price_cents >= 0),
  currency        text not null default 'usd',
  status          text not null default 'waitlist'
                  check (status in ('live', 'waitlist', 'sold_out', 'archived')),
  launch_label    text,
  sizes           text[] not null default array['XS','S','M','L','XL','XXL'],
  -- {"M": 12, "L": 0}. A size missing from the object is treated as unlimited.
  inventory       jsonb not null default '{}'::jsonb,
  tags            text[] not null default '{}',
  featured        boolean not null default false,
  sort_order      integer not null default 0,
  stripe_price_id text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

drop trigger if exists products_updated_at on public.products;
create trigger products_updated_at before update on public.products
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Analytics
-- ---------------------------------------------------------------------------
create table if not exists public.visitors (
  id             uuid primary key,
  first_seen     timestamptz not null default now(),
  last_seen      timestamptz not null default now(),
  email          text,
  first_referrer text,
  first_landing  text,
  first_utm      jsonb,
  device         text,
  browser        text,
  os             text,
  country        text,
  region         text,
  city           text,
  session_count  integer not null default 0,
  event_count    integer not null default 0,
  -- Snapshot of the storefront's personalization profile for this visitor.
  profile        jsonb not null default '{}'::jsonb,
  is_bot         boolean not null default false
);
create index if not exists visitors_last_seen_idx on public.visitors (last_seen desc);
create index if not exists visitors_email_idx on public.visitors (email) where email is not null;

create table if not exists public.sessions (
  id            uuid primary key,
  visitor_id    uuid not null references public.visitors (id) on delete cascade,
  started_at    timestamptz not null default now(),
  last_seen     timestamptz not null default now(),
  landing_path  text,
  referrer      text,
  referrer_host text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  device        text,
  browser       text,
  os            text,
  country       text,
  city          text,
  page_views    integer not null default 0,
  events        integer not null default 0
);
create index if not exists sessions_started_idx on public.sessions (started_at desc);
create index if not exists sessions_visitor_idx on public.sessions (visitor_id, started_at desc);

create table if not exists public.page_views (
  id           uuid primary key,
  visitor_id   uuid not null references public.visitors (id) on delete cascade,
  session_id   uuid references public.sessions (id) on delete cascade,
  path         text not null,
  title        text,
  product_slug text,
  referrer     text,
  started_at   timestamptz not null default now(),
  active_ms    integer not null default 0,
  max_scroll   smallint not null default 0,
  updated_at   timestamptz not null default now()
);
create index if not exists page_views_started_idx on public.page_views (started_at desc);
create index if not exists page_views_product_idx on public.page_views (product_slug, started_at desc)
  where product_slug is not null;
create index if not exists page_views_session_idx on public.page_views (session_id);
create index if not exists page_views_visitor_idx on public.page_views (visitor_id, started_at desc);

create table if not exists public.events (
  id           bigint generated always as identity primary key,
  visitor_id   uuid not null references public.visitors (id) on delete cascade,
  session_id   uuid references public.sessions (id) on delete cascade,
  type         text not null,
  path         text,
  product_slug text,
  label        text,
  value        numeric,
  props        jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index if not exists events_created_idx on public.events (created_at desc);
create index if not exists events_type_created_idx on public.events (type, created_at desc);
create index if not exists events_product_idx on public.events (product_slug, type) where product_slug is not null;
create index if not exists events_visitor_idx on public.events (visitor_id, created_at desc);
create index if not exists events_session_idx on public.events (session_id);

-- ---------------------------------------------------------------------------
-- Waitlist / email list
-- ---------------------------------------------------------------------------
create table if not exists public.waitlist (
  id           uuid primary key default gen_random_uuid(),
  email        text not null,
  product_slug text references public.products (slug) on update cascade on delete cascade,
  product_key  text generated always as (coalesce(product_slug, '')) stored,
  size         text,
  visitor_id   uuid references public.visitors (id) on delete set null,
  source       text,
  notified_at  timestamptz,
  created_at   timestamptz not null default now(),
  unique (email, product_key)
);
create index if not exists waitlist_created_idx on public.waitlist (created_at desc);

-- ---------------------------------------------------------------------------
-- Orders (filled by the Stripe webhook once checkout is wired)
-- ---------------------------------------------------------------------------
create table if not exists public.orders (
  id                uuid primary key default gen_random_uuid(),
  stripe_session_id text unique,
  visitor_id        uuid references public.visitors (id) on delete set null,
  email             text,
  status            text not null default 'pending'
                    check (status in ('pending', 'paid', 'refunded', 'cancelled')),
  amount_cents      integer not null default 0,
  currency          text not null default 'usd',
  -- [{"slug": "...", "size": "M", "qty": 1, "price_cents": 18500}]
  items             jsonb not null default '[]'::jsonb,
  created_at        timestamptz not null default now()
);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.admins     enable row level security;
alter table public.products   enable row level security;
alter table public.visitors   enable row level security;
alter table public.sessions   enable row level security;
alter table public.page_views enable row level security;
alter table public.events     enable row level security;
alter table public.waitlist   enable row level security;
alter table public.orders     enable row level security;

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists "storefront reads products" on public.products;
create policy "storefront reads products" on public.products
  for select to anon, authenticated using (status <> 'archived');

drop policy if exists "admins manage products" on public.products;
create policy "admins manage products" on public.products
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

do $$
declare
  t text;
begin
  foreach t in array array['visitors','sessions','page_views','events','waitlist','orders'] loop
    execute format('drop policy if exists "admins read %1$s" on public.%1$I', t);
    execute format('create policy "admins read %1$s" on public.%1$I for select to authenticated using (public.is_admin())', t);
  end loop;
end $$;

drop policy if exists "admins delete waitlist" on public.waitlist;
create policy "admins delete waitlist" on public.waitlist
  for delete to authenticated using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Ingest (service_role only): one round trip per tracker flush
-- ---------------------------------------------------------------------------
create or replace function public.ingest(p jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare
  ctx         jsonb := coalesce(p -> 'context', '{}'::jsonb);
  sess        jsonb := coalesce(p -> 'session', '{}'::jsonb);
  vid         uuid  := (p ->> 'visitor_id')::uuid;
  sid         uuid  := nullif(p ->> 'session_id', '')::uuid;
  evs         jsonb := case when jsonb_typeof(p -> 'events') = 'array' then p -> 'events' else '[]'::jsonb end;
  views       jsonb := case when jsonb_typeof(p -> 'views') = 'array' then p -> 'views' else '[]'::jsonb end;
  n_events    int   := jsonb_array_length(case when jsonb_typeof(p -> 'events') = 'array' then p -> 'events' else '[]'::jsonb end);
  new_session boolean := false;
begin
  if vid is null then
    raise exception 'visitor_id required' using errcode = '22023';
  end if;

  insert into public.visitors as v (
    id, first_referrer, first_landing, first_utm, device, browser, os,
    country, region, city, is_bot, profile, event_count
  ) values (
    vid,
    left(sess ->> 'referrer', 500),
    left(sess ->> 'landing_path', 500),
    case when jsonb_typeof(sess -> 'utm') = 'object' then sess -> 'utm' end,
    left(ctx ->> 'device', 40), left(ctx ->> 'browser', 40), left(ctx ->> 'os', 40),
    left(ctx ->> 'country', 8), left(ctx ->> 'region', 80), left(ctx ->> 'city', 80),
    coalesce((ctx ->> 'is_bot')::boolean, false),
    case when jsonb_typeof(p -> 'profile') = 'object' then p -> 'profile' else '{}'::jsonb end,
    n_events
  )
  on conflict (id) do update set
    last_seen   = now(),
    device      = coalesce(excluded.device, v.device),
    browser     = coalesce(excluded.browser, v.browser),
    os          = coalesce(excluded.os, v.os),
    country     = coalesce(excluded.country, v.country),
    region      = coalesce(excluded.region, v.region),
    city        = coalesce(excluded.city, v.city),
    is_bot      = v.is_bot or excluded.is_bot,
    profile     = case when jsonb_typeof(p -> 'profile') = 'object' then p -> 'profile' else v.profile end,
    event_count = v.event_count + n_events;

  if sid is not null then
    insert into public.sessions as s (
      id, visitor_id, landing_path, referrer, referrer_host,
      utm_source, utm_medium, utm_campaign,
      device, browser, os, country, city, events
    ) values (
      sid, vid,
      left(sess ->> 'landing_path', 500),
      left(sess ->> 'referrer', 500),
      left(sess ->> 'referrer_host', 200),
      left(sess -> 'utm' ->> 'source', 120),
      left(sess -> 'utm' ->> 'medium', 120),
      left(sess -> 'utm' ->> 'campaign', 120),
      left(ctx ->> 'device', 40), left(ctx ->> 'browser', 40), left(ctx ->> 'os', 40),
      left(ctx ->> 'country', 8), left(ctx ->> 'city', 80),
      n_events
    )
    on conflict (id) do update set
      last_seen = now(),
      events    = s.events + n_events
    where s.visitor_id = excluded.visitor_id
    returning (xmax = 0) into new_session;

    if coalesce(new_session, false) then
      update public.visitors set session_count = session_count + 1 where id = vid;
    end if;
  end if;

  insert into public.events (visitor_id, session_id, type, path, product_slug, label, value, props, created_at)
  select
    vid, sid,
    left(e ->> 'type', 40),
    left(e ->> 'path', 500),
    left(e ->> 'product', 120),
    left(e ->> 'label', 200),
    case when jsonb_typeof(e -> 'value') = 'number' then (e ->> 'value')::numeric end,
    case when jsonb_typeof(e -> 'props') = 'object' then e -> 'props' else '{}'::jsonb end,
    public._clamp_ts(e ->> 'ts')
  from jsonb_array_elements(evs) e
  where coalesce(e ->> 'type', '') <> '';

  if jsonb_array_length(views) > 0 then
    insert into public.page_views as pv (
      id, visitor_id, session_id, path, title, product_slug, referrer, started_at, active_ms, max_scroll
    )
    select
      (x ->> 'id')::uuid, vid, sid,
      left(coalesce(x ->> 'path', '/'), 500),
      left(x ->> 'title', 200),
      left(x ->> 'product', 120),
      left(x ->> 'referrer', 500),
      public._clamp_ts(x ->> 'started_at'),
      least(greatest(coalesce((x ->> 'active_ms')::numeric, 0), 0), 14400000)::int,
      least(greatest(coalesce((x ->> 'max_scroll')::numeric, 0), 0), 100)::smallint
    from jsonb_array_elements(views) x
    where x ->> 'id' is not null
    on conflict (id) do update set
      active_ms  = greatest(pv.active_ms, excluded.active_ms),
      max_scroll = greatest(pv.max_scroll, excluded.max_scroll),
      updated_at = now()
    where pv.visitor_id = excluded.visitor_id;

    if sid is not null then
      update public.sessions
         set page_views = (select count(*) from public.page_views where session_id = sid),
             last_seen  = now()
       where id = sid;
    end if;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Waitlist join (service_role only)
-- ---------------------------------------------------------------------------
create or replace function public.join_waitlist(
  p_email   text,
  p_product text default null,
  p_size    text default null,
  p_visitor uuid default null,
  p_source  text default null
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_email   text := lower(trim(p_email));
  v_visitor uuid := p_visitor;
  v_new     boolean;
  v_count   int;
begin
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 254 then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  if p_product is not null and not exists (select 1 from public.products where slug = p_product) then
    raise exception 'unknown product' using errcode = '22023';
  end if;
  if v_visitor is not null and not exists (select 1 from public.visitors where id = v_visitor) then
    v_visitor := null;
  end if;

  insert into public.waitlist as w (email, product_slug, size, visitor_id, source)
  values (v_email, p_product, left(p_size, 8), v_visitor, left(p_source, 40))
  on conflict (email, product_key) do update set
    size       = coalesce(excluded.size, w.size),
    visitor_id = coalesce(excluded.visitor_id, w.visitor_id)
  returning (xmax = 0) into v_new;

  if v_visitor is not null then
    update public.visitors set email = v_email where id = v_visitor;
  end if;

  select count(*) into v_count from public.waitlist where product_key = coalesce(p_product, '');

  return jsonb_build_object('created', v_new, 'count', v_count);
end $$;

-- ---------------------------------------------------------------------------
-- Personalization variant performance (shared by storefront + admin)
--   exposures   = sessions that saw slot/variant
--   clicks      = sessions that clicked that slot/variant
--   conversions = sessions with add_to_cart / waitlist_join / purchase AFTER
--                 the exposure (matching the product for product:* variants)
-- ---------------------------------------------------------------------------
create or replace function public.variant_stats(p_from timestamptz, p_to timestamptz)
returns table (slot text, variant text, exposures bigint, clicks bigint, conversions bigint)
language sql stable security definer set search_path = public as $$
  with exp as (
    select e.session_id, e.props ->> 'slot' as slot, e.props ->> 'variant' as variant,
           min(e.created_at) as first_at
      from public.events e
     where e.type = 'exposure' and e.session_id is not null
       and e.created_at >= p_from and e.created_at < p_to
       and e.props ? 'slot' and e.props ? 'variant'
     group by 1, 2, 3
  ),
  clk as (
    select distinct e.session_id, e.props ->> 'slot' as slot, e.props ->> 'variant' as variant
      from public.events e
     where e.type = 'click' and e.session_id is not null
       and e.created_at >= p_from and e.created_at < p_to
       and e.props ? 'slot'
  ),
  conv as (
    select e.session_id, e.product_slug, min(e.created_at) as at
      from public.events e
     where e.type in ('add_to_cart', 'waitlist_join', 'purchase') and e.session_id is not null
       and e.created_at >= p_from and e.created_at < p_to
     group by 1, 2
  )
  select x.slot, x.variant,
         count(*)::bigint as exposures,
         count(c.session_id)::bigint as clicks,
         count(*) filter (where exists (
           select 1 from conv v
            where v.session_id = x.session_id
              and v.at >= x.first_at
              and (x.variant not like 'product:%' or v.product_slug = substr(x.variant, 9))
         ))::bigint as conversions
    from exp x
    left join clk c on c.session_id = x.session_id and c.slot = x.slot and c.variant = x.variant
   group by 1, 2
   order by 1, 3 desc;
$$;

-- ---------------------------------------------------------------------------
-- Admin reporting
-- ---------------------------------------------------------------------------
create or replace function public._kpis(p_from timestamptz, p_to timestamptz) returns jsonb
language sql stable security definer set search_path = public as $$
  with s as (
    select s.* from public.sessions s
      join public.visitors v on v.id = s.visitor_id and not v.is_bot
     where s.started_at >= p_from and s.started_at < p_to
  ),
  pv as (
    select pv.* from public.page_views pv
      join public.visitors v on v.id = pv.visitor_id and not v.is_bot
     where pv.started_at >= p_from and pv.started_at < p_to
  ),
  e as (
    select e.* from public.events e
      join public.visitors v on v.id = e.visitor_id and not v.is_bot
     where e.created_at >= p_from and e.created_at < p_to
  )
  select jsonb_build_object(
    'visitors',         (select count(distinct visitor_id) from s),
    'new_visitors',     (select count(*) from public.visitors v where not v.is_bot and v.first_seen >= p_from and v.first_seen < p_to),
    'sessions',         (select count(*) from s),
    'pageviews',        (select count(*) from pv),
    'avg_session_ms',   (select coalesce(round(avg(extract(epoch from (last_seen - started_at)) * 1000)), 0) from s),
    'bounce_rate',      (select coalesce(avg(case when page_views <= 1 then 1.0 else 0.0 end), 0) from s),
    'product_views',    (select count(*) from pv where product_slug is not null),
    'avg_product_view_ms', (select coalesce(round(avg(active_ms)), 0) from pv where product_slug is not null and active_ms > 0),
    'clicks',           (select count(*) from e where type = 'click'),
    'add_to_cart',      (select count(*) from e where type = 'add_to_cart'),
    'checkouts',        (select count(*) from e where type = 'checkout_start'),
    'waitlist',         (select count(*) from public.waitlist w where w.created_at >= p_from and w.created_at < p_to),
    'purchases',        (select count(*) from public.orders o where o.status = 'paid' and o.created_at >= p_from and o.created_at < p_to),
    'revenue_cents',    (select coalesce(sum(amount_cents), 0) from public.orders o where o.status = 'paid' and o.created_at >= p_from and o.created_at < p_to)
  );
$$;

create or replace function public.admin_overview(p_from timestamptz, p_to timestamptz, p_tz text default 'UTC')
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  v_bucket text := case when p_to - p_from <= interval '2 days' then 'hour' else 'day' end;
  v_span   interval := p_to - p_from;
  result   jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  with
  sc as (
    select s.* from public.sessions s
      join public.visitors v on v.id = s.visitor_id and not v.is_bot
     where s.started_at >= p_from and s.started_at < p_to
  ),
  pvc as (
    select pv.* from public.page_views pv
      join public.visitors v on v.id = pv.visitor_id and not v.is_bot
     where pv.started_at >= p_from and pv.started_at < p_to
  ),
  ec as (
    select e.* from public.events e
      join public.visitors v on v.id = e.visitor_id and not v.is_bot
     where e.created_at >= p_from and e.created_at < p_to
  ),
  series as (
    select g.b,
           coalesce(x.visitors, 0) as visitors,
           coalesce(x.pageviews, 0) as pageviews,
           coalesce(x.product_views, 0) as product_views
      from generate_series(
             date_trunc(v_bucket, p_from at time zone p_tz),
             date_trunc(v_bucket, (p_to - interval '1 second') at time zone p_tz),
             ('1 ' || v_bucket)::interval
           ) g(b)
      left join (
        select date_trunc(v_bucket, started_at at time zone p_tz) as b,
               count(distinct visitor_id) as visitors,
               count(*) as pageviews,
               count(*) filter (where product_slug is not null) as product_views
          from pvc group by 1
      ) x on x.b = g.b
  ),
  funnel as (
    select
      (select count(*) from sc) as sessions,
      (select count(distinct session_id) from pvc where product_slug is not null) as viewed_product,
      (select count(distinct session_id) from ec where type in ('add_to_cart', 'waitlist_join')) as engaged,
      (select count(distinct session_id) from ec where type = 'add_to_cart') as added_to_cart,
      (select count(distinct session_id) from ec where type = 'checkout_start') as checkout,
      (select count(distinct session_id) from ec where type = 'purchase') as purchased
  )
  select jsonb_build_object(
    'range',    jsonb_build_object('from', p_from, 'to', p_to, 'bucket', v_bucket, 'tz', p_tz),
    'kpis',     public._kpis(p_from, p_to),
    'previous', public._kpis(p_from - v_span, p_from),
    'live',     (select count(distinct s.visitor_id) from public.sessions s
                   join public.visitors v on v.id = s.visitor_id and not v.is_bot
                  where s.last_seen > now() - interval '5 minutes'),
    'series',   coalesce((select jsonb_agg(jsonb_build_object(
                    't', to_char(b, 'YYYY-MM-DD"T"HH24:MI:SS'),
                    'visitors', visitors, 'pageviews', pageviews, 'product_views', product_views
                  ) order by b) from series), '[]'::jsonb),
    'funnel',   (select to_jsonb(f) from funnel f),
    'top_pages', coalesce((select jsonb_agg(t order by t.views desc) from (
                    select path, count(*) as views, count(distinct visitor_id) as visitors,
                           coalesce(round(avg(active_ms) filter (where active_ms > 0)), 0) as avg_ms,
                           coalesce(round(avg(max_scroll)), 0) as avg_scroll
                      from pvc group by path order by count(*) desc limit 12) t), '[]'::jsonb),
    'referrers', coalesce((select jsonb_agg(t order by t.sessions desc) from (
                    select coalesce(nullif(referrer_host, ''), 'Direct') as name, count(*) as sessions
                      from sc group by 1 order by 2 desc limit 10) t), '[]'::jsonb),
    'campaigns', coalesce((select jsonb_agg(t order by t.sessions desc) from (
                    select concat_ws(' / ', utm_source, utm_medium, utm_campaign) as name, count(*) as sessions
                      from sc where utm_source is not null or utm_campaign is not null
                     group by 1 order by 2 desc limit 10) t), '[]'::jsonb),
    'devices',  coalesce((select jsonb_agg(t order by t.sessions desc) from (
                    select coalesce(device, 'Unknown') as name, count(*) as sessions
                      from sc group by 1 order by 2 desc) t), '[]'::jsonb),
    'browsers', coalesce((select jsonb_agg(t order by t.sessions desc) from (
                    select coalesce(browser, 'Unknown') as name, count(*) as sessions
                      from sc group by 1 order by 2 desc limit 8) t), '[]'::jsonb),
    'countries', coalesce((select jsonb_agg(t order by t.sessions desc) from (
                    select coalesce(country, '—') as name, count(*) as sessions
                      from sc group by 1 order by 2 desc limit 12) t), '[]'::jsonb),
    'top_clicks', coalesce((select jsonb_agg(t order by t.clicks desc) from (
                    select coalesce(label, '(unlabelled)') as label, count(*) as clicks,
                           count(distinct visitor_id) as visitors
                      from ec where type = 'click' group by 1 order by 2 desc limit 15) t), '[]'::jsonb),
    'event_types', coalesce((select jsonb_agg(t order by t.count desc) from (
                    select type, count(*) as count from ec group by 1 order by 2 desc) t), '[]'::jsonb)
  ) into result;

  return result;
end $$;

create or replace function public.admin_products(p_from timestamptz, p_to timestamptz)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  with
  pvc as (
    select pv.* from public.page_views pv
      join public.visitors v on v.id = pv.visitor_id and not v.is_bot
     where pv.started_at >= p_from and pv.started_at < p_to and pv.product_slug is not null
  ),
  ec as (
    select e.* from public.events e
      join public.visitors v on v.id = e.visitor_id and not v.is_bot
     where e.created_at >= p_from and e.created_at < p_to and e.product_slug is not null
  ),
  sold as (
    select i ->> 'slug' as slug,
           sum(coalesce((i ->> 'qty')::int, 1)) as units,
           sum(coalesce((i ->> 'qty')::int, 1) * coalesce((i ->> 'price_cents')::int, 0)) as revenue_cents
      from public.orders o, jsonb_array_elements(o.items) i
     where o.status = 'paid' and o.created_at >= p_from and o.created_at < p_to
     group by 1
  )
  select coalesce(jsonb_agg(row_data order by sort_order, name), '[]'::jsonb) into result
  from (
    select p.sort_order, p.name,
      jsonb_build_object(
        'slug', p.slug, 'name', p.name, 'style_code', p.style_code, 'colorway', p.colorway,
        'status', p.status, 'price_cents', p.price_cents, 'featured', p.featured,
        'views',          (select count(*) from pvc where product_slug = p.slug),
        'viewers',        (select count(distinct visitor_id) from pvc where product_slug = p.slug),
        'view_sessions',  (select count(distinct session_id) from pvc where product_slug = p.slug),
        'avg_view_ms',    (select coalesce(round(avg(active_ms)), 0) from pvc where product_slug = p.slug and active_ms > 0),
        'median_view_ms', (select coalesce(round(percentile_cont(0.5) within group (order by active_ms)), 0)
                             from pvc where product_slug = p.slug and active_ms > 0),
        'total_view_ms',  (select coalesce(sum(active_ms), 0) from pvc where product_slug = p.slug),
        'avg_scroll',     (select coalesce(round(avg(max_scroll)), 0) from pvc where product_slug = p.slug),
        'add_to_cart',    (select count(*) from ec where product_slug = p.slug and type = 'add_to_cart'),
        'atc_sessions',   (select count(distinct session_id) from ec where product_slug = p.slug and type = 'add_to_cart'),
        'waitlist',       (select count(*) from public.waitlist w where w.product_slug = p.slug and w.created_at >= p_from and w.created_at < p_to),
        'waitlist_total', (select count(*) from public.waitlist w where w.product_slug = p.slug),
        'size_guide_opens', (select count(*) from ec where product_slug = p.slug and type = 'size_guide_open'),
        'units_sold',     coalesce((select units from sold where sold.slug = p.slug), 0),
        'revenue_cents',  coalesce((select revenue_cents from sold where sold.slug = p.slug), 0),
        'sizes', coalesce((select jsonb_object_agg(size, n) from (
                   select props ->> 'size' as size, count(*) as n from ec
                    where product_slug = p.slug and type in ('size_select', 'add_to_cart', 'waitlist_join')
                      and props ? 'size'
                    group by 1) z where size is not null), '{}'::jsonb),
        'images', coalesce((select jsonb_object_agg(idx, n) from (
                   select props ->> 'index' as idx, count(*) as n from ec
                    where product_slug = p.slug and type = 'image_view' and props ? 'index'
                    group by 1) z where idx is not null), '{}'::jsonb),
        'daily', coalesce((select jsonb_agg(jsonb_build_object('d', d, 'views', n) order by d) from (
                   select to_char(date_trunc('day', started_at), 'YYYY-MM-DD') as d, count(*) as n
                     from pvc where product_slug = p.slug group by 1) z), '[]'::jsonb)
      ) as row_data
    from public.products p
  ) rows;

  return result;
end $$;

create or replace function public.admin_activity(p_limit int default 100, p_type text default null)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(a order by a.at desc), '[]'::jsonb) into result from (
    select * from (
      select 'page_view'::text as type, pv.started_at as at, pv.visitor_id, pv.session_id,
             pv.path, pv.product_slug, pv.title as label, null::numeric as value,
             jsonb_build_object('active_ms', pv.active_ms, 'max_scroll', pv.max_scroll) as props,
             v.country, v.device, v.email
        from public.page_views pv join public.visitors v on v.id = pv.visitor_id
       where not v.is_bot and (p_type is null or p_type = 'page_view')
       order by pv.started_at desc limit greatest(p_limit, 1)
    ) a1
    union all
    select * from (
      select e.type, e.created_at, e.visitor_id, e.session_id, e.path, e.product_slug, e.label, e.value,
             e.props, v.country, v.device, v.email
        from public.events e join public.visitors v on v.id = e.visitor_id
       where not v.is_bot and (p_type is null or e.type = p_type)
       order by e.created_at desc limit greatest(p_limit, 1)
    ) a2
    order by at desc
    limit greatest(p_limit, 1)
  ) a;

  return result;
end $$;

create or replace function public.admin_visitor(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'visitor', (select to_jsonb(v) from public.visitors v where v.id = p_id),
    'sessions', coalesce((select jsonb_agg(to_jsonb(s) order by s.started_at desc)
                  from (select * from public.sessions where visitor_id = p_id order by started_at desc limit 50) s), '[]'::jsonb),
    'timeline', coalesce((select jsonb_agg(t order by t.at desc) from (
                  select 'page_view'::text as type, started_at as at, session_id, path, product_slug,
                         title as label, jsonb_build_object('active_ms', active_ms, 'max_scroll', max_scroll) as props
                    from public.page_views where visitor_id = p_id
                  union all
                  select type, created_at, session_id, path, product_slug, label, props
                    from public.events where visitor_id = p_id
                  order by at desc limit 400) t), '[]'::jsonb),
    'products', coalesce((select jsonb_agg(t order by t.total_ms desc) from (
                  select product_slug as slug, count(*) as views, sum(active_ms) as total_ms
                    from public.page_views where visitor_id = p_id and product_slug is not null
                   group by 1) t), '[]'::jsonb),
    'waitlist', coalesce((select jsonb_agg(to_jsonb(w) order by w.created_at desc)
                  from public.waitlist w where w.visitor_id = p_id), '[]'::jsonb),
    'orders',   coalesce((select jsonb_agg(to_jsonb(o) order by o.created_at desc)
                  from public.orders o where o.visitor_id = p_id), '[]'::jsonb)
  ) into result;

  return result;
end $$;

create or replace function public.admin_personalization(p_from timestamptz, p_to timestamptz)
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'variants', coalesce((select jsonb_agg(to_jsonb(t)) from public.variant_stats(p_from, p_to) t), '[]'::jsonb),
    'segments', coalesce((select jsonb_agg(t order by t.visitors desc) from (
                  select coalesce(profile ->> 'segment', 'unclassified') as segment, count(*) as visitors
                    from public.visitors
                   where not is_bot and last_seen >= p_from and last_seen < p_to
                   group by 1) t), '[]'::jsonb),
    'interests', coalesce((select jsonb_agg(t order by t.visitors desc) from (
                  select profile ->> 'top' as product, count(*) as visitors
                    from public.visitors
                   where not is_bot and last_seen >= p_from and last_seen < p_to and profile ? 'top'
                   group by 1) t), '[]'::jsonb)
  ) into result;

  return result;
end $$;

-- ---------------------------------------------------------------------------
-- Function privileges
-- ---------------------------------------------------------------------------
revoke all on function public._clamp_ts(text)                                   from public, anon, authenticated;
revoke all on function public._kpis(timestamptz, timestamptz)                    from public, anon, authenticated;
revoke all on function public.ingest(jsonb)                                      from public, anon, authenticated;
revoke all on function public.join_waitlist(text, text, text, uuid, text)        from public, anon, authenticated;
revoke all on function public.variant_stats(timestamptz, timestamptz)            from public, anon, authenticated;
revoke all on function public.admin_overview(timestamptz, timestamptz, text)     from public, anon;
revoke all on function public.admin_products(timestamptz, timestamptz)           from public, anon;
revoke all on function public.admin_activity(int, text)                          from public, anon;
revoke all on function public.admin_visitor(uuid)                                from public, anon;
revoke all on function public.admin_personalization(timestamptz, timestamptz)    from public, anon;

grant execute on function public.ingest(jsonb)                               to service_role;
grant execute on function public.join_waitlist(text, text, text, uuid, text) to service_role;
grant execute on function public.variant_stats(timestamptz, timestamptz)     to service_role;
grant execute on function public.is_admin()                                  to anon, authenticated, service_role;
grant execute on function public.admin_overview(timestamptz, timestamptz, text)  to authenticated;
grant execute on function public.admin_products(timestamptz, timestamptz)        to authenticated;
grant execute on function public.admin_activity(int, text)                       to authenticated;
grant execute on function public.admin_visitor(uuid)                             to authenticated;
grant execute on function public.admin_personalization(timestamptz, timestamptz) to authenticated;
