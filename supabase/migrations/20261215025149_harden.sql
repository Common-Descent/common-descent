-- =============================================================================
-- Hardening pass (Supabase security + performance advisors)
-- =============================================================================

-- Pin search_path on the two helpers that did not set it.
alter function public.set_updated_at() set search_path = '';
alter function public._clamp_ts(text) set search_path = '';

-- Trigger functions are never called directly; is_admin() is only needed by
-- signed-in users (anon policies never call it).
revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated, service_role;

-- Cover foreign keys used by cascades and the admin visitor view.
create index if not exists waitlist_product_slug_idx on public.waitlist (product_slug);
create index if not exists waitlist_visitor_idx on public.waitlist (visitor_id);
create index if not exists orders_visitor_idx on public.orders (visitor_id);

-- Evaluate auth.uid() once per query, not once per row.
drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));

-- One permissive policy per role and action on products.
drop policy if exists "storefront reads products" on public.products;
drop policy if exists "admins manage products" on public.products;
drop policy if exists "anon reads products" on public.products;
drop policy if exists "authenticated reads products" on public.products;
drop policy if exists "admins insert products" on public.products;
drop policy if exists "admins update products" on public.products;
drop policy if exists "admins delete products" on public.products;

create policy "anon reads products" on public.products
  for select to anon using (status <> 'archived');
create policy "authenticated reads products" on public.products
  for select to authenticated using (status <> 'archived' or (select public.is_admin()));
create policy "admins insert products" on public.products
  for insert to authenticated with check ((select public.is_admin()));
create policy "admins update products" on public.products
  for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admins delete products" on public.products
  for delete to authenticated using ((select public.is_admin()));
