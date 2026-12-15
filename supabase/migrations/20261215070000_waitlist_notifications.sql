-- Keep a one-time checkout alert independent from recurring release notices.
begin;
alter table public.waitlist
  add column if not exists opening_only boolean generated always as (coalesce(source = 'checkout', false)) stored,
  add column if not exists confirmation_sent_at timestamptz;
alter table public.waitlist drop constraint if exists waitlist_email_product_key_key;
create unique index if not exists waitlist_interest_idx on public.waitlist(email, product_key, opening_only);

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
  v_id uuid;
  v_confirmed timestamptz;
begin
  if v_email is null or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 254 then
    raise exception 'invalid email' using errcode = '22023';
  end if;
  if p_product is not null and not exists (select 1 from public.products where slug = p_product and status <> 'archived') then
    raise exception 'unknown product' using errcode = '22023';
  end if;
  if v_visitor is not null and not exists (select 1 from public.visitors where id = v_visitor) then
    v_visitor := null;
  end if;

  insert into public.waitlist as w (email, product_slug, size, visitor_id, source)
  values (v_email, p_product, left(p_size, 8), v_visitor, left(p_source, 40))
  on conflict (email, product_key, opening_only) do update set
    size       = coalesce(excluded.size, w.size),
    visitor_id = coalesce(excluded.visitor_id, w.visitor_id)
  returning (xmax = 0), w.id, w.confirmation_sent_at into v_new, v_id, v_confirmed;

  if v_visitor is not null then
    update public.visitors set email = v_email where id = v_visitor;
  end if;

  return jsonb_build_object('created', v_new, 'id', v_id, 'confirmed', v_confirmed is not null);
end $$;

revoke all on function public.join_waitlist(text,text,text,uuid,text) from public, anon, authenticated;
grant execute on function public.join_waitlist(text,text,text,uuid,text) to service_role;
commit;
