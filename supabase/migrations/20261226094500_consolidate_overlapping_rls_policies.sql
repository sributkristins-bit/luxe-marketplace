-- Consolidate overlapping authenticated RLS policies without changing their access rules.

drop policy if exists "admin read all product reports" on public.product_reports;
drop policy if exists "users read own product reports" on public.product_reports;
create policy "read product reports by owner or admin"
on public.product_reports for select to authenticated
using (
  reporter_user_id = (select auth.uid())
  or (select private.is_admin())
);

drop policy if exists "read active products" on public.products;
create policy "read active products" on public.products
for select to anon using (status = 'active');

drop policy if exists "admin read all products" on public.products;
drop policy if exists "read chatted products" on public.products;
drop policy if exists "read own products" on public.products;
drop policy if exists "read products in transactions" on public.products;
create policy "read products for authenticated members" on public.products
for select to authenticated
using (
  status = 'active'
  or chatted_about(id)
  or seller_id = (select auth.uid())::text
  or exists (
    select 1 from public.verified_transactions vt
    where vt.product_id = products.id
      and (vt.buyer_id = (select auth.uid()) or vt.seller_id = (select auth.uid())::text)
  )
  or (select private.is_admin())
);

drop policy if exists "update own product" on public.products;
drop policy if exists "admin moderate product status" on public.products;
create policy "update products by owner or admin" on public.products
for update to authenticated
using (
  (select private.is_admin())
  or (
    seller_id = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid())
        and up.account_role in ('seller', 'admin')
    )
    and exists (select 1 from public.sellers s where s.id = (select auth.uid())::text)
  )
)
with check (
  (select private.is_admin())
  or (
    seller_id = (select auth.uid())::text
    and availability = 'available'
    and (image_path is null or image_path like (select auth.uid())::text || '/%')
    and not exists (
      select 1 from unnest(coalesce(additional_image_paths, '{}'::text[])) img
      where img not like (select auth.uid())::text || '/%'
    )
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid())
        and up.account_role in ('seller', 'admin')
    )
    and exists (select 1 from public.sellers s where s.id = (select auth.uid())::text)
  )
);

drop policy if exists "admin read all profiles" on public.user_profiles;
drop policy if exists "profile owner read" on public.user_profiles;
create policy "read profiles by owner or admin" on public.user_profiles
for select to authenticated
using (user_id = (select auth.uid()) or (select private.is_admin()));

drop policy if exists "admin read all transactions" on public.verified_transactions;
drop policy if exists "participants read transactions" on public.verified_transactions;
create policy "read transactions by participant or admin" on public.verified_transactions
for select to authenticated
using (
  buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())::text
  or (select private.is_admin())
);
