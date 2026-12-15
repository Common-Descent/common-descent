begin;
alter table public.products add column editorial jsonb;
update public.products set status='waitlist', launch_label='Coming soon' where status <> 'archived';

-- Keep stock and future pricing private, even for authenticated non-staff.
drop policy "authenticated reads products" on public.products;
create policy "staff reads products" on public.products for select to authenticated using ((select public.is_admin()));
revoke select on public.products from anon, public;
grant select (slug,name,style_code,colorway,status,sizes,tags,featured,sort_order,editorial) on public.products to anon;
grant select,insert,update on public.products to authenticated;

create table public.product_media (
 id uuid primary key default gen_random_uuid(),
 content bytea not null check(octet_length(content) between 1 and 2097152),
 width int not null, height int not null, created_at timestamptz not null default now()
);
alter table public.product_media enable row level security;
grant select,insert on public.product_media to authenticated;
grant select on public.product_media to anon;
create policy "staff uploads" on public.product_media for insert to authenticated with check ((select public.is_admin()));
create policy "staff previews" on public.product_media for select to authenticated using ((select public.is_admin()));
create policy "published photos" on public.product_media for select to anon using (
 exists(select 1 from public.products p where p.status='waitlist' and p.editorial->'images' @> jsonb_build_array(jsonb_build_object('src','/media/'||product_media.id::text)))
);

create table public.inventory_history(
 id uuid primary key default gen_random_uuid(), slug text not null,
 previous jsonb not null, current_stock jsonb not null, actor uuid default auth.uid(),
 changed_at timestamptz not null default now()
);
alter table public.inventory_history enable row level security;
revoke all on public.inventory_history from public,anon,authenticated;
grant select on public.inventory_history to authenticated;
create policy "staff stock history" on public.inventory_history for select to authenticated using ((select public.is_admin()));
create function public.log_stock() returns trigger language plpgsql security definer set search_path='' as $$
declare prior jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else old.inventory end;
begin
 if prior is distinct from new.inventory then
   if exists (select from jsonb_each(new.inventory) e where not (e.key=any(new.sizes)) or jsonb_typeof(e.value)<>'number' or e.value::text !~ '^[0-9]{1,7}$') then
     raise exception 'Invalid size or stock count';
   end if;
   insert into public.inventory_history(slug,previous,current_stock) values(new.slug,prior,new.inventory);
 end if;
 return new;
end $$;
revoke execute on function public.log_stock() from public,anon,authenticated;
create trigger log_stock after insert or update of inventory on public.products for each row execute function public.log_stock();
notify pgrst,'reload schema';
commit;
