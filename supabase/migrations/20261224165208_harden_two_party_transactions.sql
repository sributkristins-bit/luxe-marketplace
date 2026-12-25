-- LUXE MARKET: two-party transaction hardening and seller/profile support
-- Apply only after reviewing this file. This migration does not handle payments or escrow.
-- Pending transaction holds expire after 72 hours unless both parties confirm first.

-- -----------------------------------------------------------------------------
-- 1. Private account profiles. Clients can read their own role but cannot write it.
--    A buyer/seller role is assigned once during the first authenticated callback.
--    Admin assignment must be performed separately by the project owner.
-- -----------------------------------------------------------------------------
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_role text not null default 'buyer'
    check (account_role in ('buyer', 'seller', 'admin')),
  display_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_profiles enable row level security;
revoke all on table public.user_profiles from anon, authenticated;
grant select on table public.user_profiles to authenticated;
drop policy if exists "profile owner read" on public.user_profiles;
create policy "profile owner read"
  on public.user_profiles for select to authenticated
  using (user_id = (select auth.uid()));

-- Backfill existing accounts. An existing seller row takes precedence; otherwise
-- an explicitly selected seller registration is retained as its initial role.
insert into public.user_profiles (user_id, account_role, display_name, phone)
select
  u.id,
  case
    -- Only an existing seller row establishes seller privileges for an existing account.
    -- raw_user_meta_data is user-editable and must never grant an authorization role.
    when s.id is not null then 'seller'
    else 'buyer'
  end,
  left(nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''), 80),
  left(nullif(trim(u.raw_user_meta_data ->> 'phone'), ''), 30)
from auth.users u
left join public.sellers s on s.id = u.id::text
on conflict (user_id) do nothing;

-- -----------------------------------------------------------------------------
-- 2. Seller storefront fields and controlled seller creation.
-- -----------------------------------------------------------------------------
alter table public.sellers add column if not exists store_slug text;
alter table public.sellers add column if not exists bio text not null default '';
alter table public.sellers add column if not exists avatar_path text;
alter table public.sellers add column if not exists banner_path text;
alter table public.sellers add column if not exists updated_at timestamptz not null default now();

update public.sellers s
set store_slug =
  coalesce(
    nullif(trim(both '-' from lower(regexp_replace(coalesce(s.display_name, 'seller'), '[^a-zA-Z0-9]+', '-', 'g'))), ''),
    'seller'
  ) || '-' || substr(md5(s.id), 1, 6)
where s.store_slug is null;

create unique index if not exists sellers_store_slug_unique
  on public.sellers (store_slug) where store_slug is not null;

alter table public.sellers drop constraint if exists sellers_store_slug_format;
alter table public.sellers add constraint sellers_store_slug_format
  check (store_slug is null or store_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
alter table public.sellers drop constraint if exists sellers_bio_length;
alter table public.sellers add constraint sellers_bio_length
  check (char_length(bio) <= 500);

-- Create missing seller rows for accounts whose initial role is seller.
insert into public.sellers (id, display_name, province, joined_year, store_slug)
select
  p.user_id::text,
  coalesce(nullif(left(trim(u.raw_user_meta_data ->> 'shop_name'), 50), ''), nullif(left(trim(p.display_name), 50), ''), 'ร้านค้าใหม่'),
  coalesce(nullif(left(trim(u.raw_user_meta_data ->> 'province'), 50), ''), 'ไม่ระบุ'),
  extract(year from now())::integer,
  coalesce(
    nullif(trim(both '-' from lower(regexp_replace(coalesce(nullif(trim(u.raw_user_meta_data ->> 'shop_name'), ''), p.display_name, 'seller'), '[^a-zA-Z0-9]+', '-', 'g'))), ''),
    'seller'
  ) || '-' || substr(p.user_id::text, 1, 6)
from public.user_profiles p
join auth.users u on u.id = p.user_id
where p.account_role = 'seller'
on conflict (id) do nothing;

-- Existing client-side seller INSERT paths are removed. New sellers are created by
-- the SECURITY DEFINER registration function below, after the caller is authenticated.
revoke insert on table public.sellers from authenticated;
revoke insert (id, display_name, province, joined_year, is_verified, store_slug, bio, avatar_path, banner_path, updated_at)
  on table public.sellers from authenticated;
revoke update on table public.sellers from authenticated;
revoke update (id, display_name, province, joined_year, is_verified, store_slug, bio, avatar_path, banner_path, updated_at)
  on table public.sellers from authenticated;
drop policy if exists "create own seller" on public.sellers;

grant select (store_slug, bio, avatar_path, banner_path)
  on table public.sellers to anon, authenticated;
grant update (display_name, province, store_slug, bio, avatar_path, banner_path, updated_at)
  on table public.sellers to authenticated;

drop policy if exists "update own seller storefront" on public.sellers;
create policy "update own seller storefront"
  on public.sellers for update to authenticated
  using (
    id = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
  )
  with check (
    id = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
    and (avatar_path is null or avatar_path like (select auth.uid())::text || '/%')
    and (banner_path is null or banner_path like (select auth.uid())::text || '/%')
  );

-- Public storefront media. Only the owning seller can upload or replace files.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seller-assets', 'seller-assets', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "seller assets upload own" on storage.objects;
create policy "seller assets upload own"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'seller-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
  );

drop policy if exists "seller assets update own" on storage.objects;
create policy "seller assets update own"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'seller-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
  )
  with check (
    bucket_id = 'seller-assets'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
  );

drop policy if exists "seller assets public read" on storage.objects;
create policy "seller assets public read"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'seller-assets');

-- Product listing images: public read, seller-only uploads.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "upload own product images" on storage.objects;
create policy "upload own product images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'product-images'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.my_image_count() < 30
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
    and exists (
      select 1 from public.sellers s where s.id = (select auth.uid())::text
    )
  );

-- This RPC is used by the OAuth callback. Existing accounts keep their current role;
-- a new account may select buyer or seller as part of registration, never admin.
create or replace function public.ensure_marketplace_profile(
  p_role text default 'buyer',
  p_display_name text default null,
  p_shop_name text default null,
  p_province text default null,
  p_phone text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_role text;
  v_shop_name text;
  v_province text;
  v_slug text;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  select up.account_role into v_role
  from public.user_profiles up
  where up.user_id = v_user_id;

  if v_role is not null then
    return v_role;
  end if;

  if exists (select 1 from public.sellers s where s.id = v_user_id::text) then
    v_role := 'seller';
  elsif p_role = 'seller' then
    v_role := 'seller';
  else
    v_role := 'buyer';
  end if;

  insert into public.user_profiles (user_id, account_role, display_name, phone)
  values (
    v_user_id,
    v_role,
    left(nullif(trim(p_display_name), ''), 80),
    left(nullif(trim(p_phone), ''), 30)
  )
  on conflict (user_id) do nothing;

  -- Re-read after INSERT to make concurrent callback requests deterministic.
  select up.account_role into v_role
  from public.user_profiles up
  where up.user_id = v_user_id;

  if v_role = 'seller' and not exists (
    select 1 from public.sellers s where s.id = v_user_id::text
  ) then
    v_shop_name := coalesce(nullif(left(trim(p_shop_name), 50), ''), nullif(left(trim(p_display_name), 50), ''), 'ร้านค้าใหม่');
    v_province := coalesce(nullif(left(trim(p_province), 50), ''), 'ไม่ระบุ');
    v_slug := coalesce(
      nullif(trim(both '-' from lower(regexp_replace(v_shop_name, '[^a-zA-Z0-9]+', '-', 'g'))), ''),
      'seller'
    ) || '-' || substr(v_user_id::text, 1, 6);

    insert into public.sellers (id, display_name, province, joined_year, store_slug)
    values (v_user_id::text, v_shop_name, v_province, extract(year from now())::integer, v_slug)
    on conflict (id) do nothing;
  end if;

  return v_role;
end;
$$;
revoke all on function public.ensure_marketplace_profile(text, text, text, text, text) from public, anon;
grant execute on function public.ensure_marketplace_profile(text, text, text, text, text) to authenticated;

-- -----------------------------------------------------------------------------
-- 3. Two-party transactions. A single pending transaction can hold one product.
--    A pending hold expires after 72 hours. Both confirmations mark the product sold.
-- -----------------------------------------------------------------------------
create table if not exists public.verified_transactions (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique default ('LM-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))),
  product_id text not null references public.products(id) on delete restrict,
  buyer_id uuid not null references auth.users(id) on delete restrict,
  seller_id text not null references public.sellers(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'cancelled', 'disputed')),
  buyer_confirmed_at timestamptz,
  seller_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '72 hours'),
  verified_at timestamptz,
  cancelled_at timestamptz,
  cancelled_by uuid references auth.users(id) on delete set null,
  check (buyer_id::text <> seller_id)
);

alter table public.verified_transactions add column if not exists expires_at timestamptz not null default (now() + interval '72 hours');
alter table public.verified_transactions add column if not exists cancelled_at timestamptz;
alter table public.verified_transactions add column if not exists cancelled_by uuid references auth.users(id) on delete set null;

create index if not exists verified_transactions_buyer_idx
  on public.verified_transactions (buyer_id, created_at desc);
create index if not exists verified_transactions_seller_idx
  on public.verified_transactions (seller_id, created_at desc);
create index if not exists verified_transactions_product_idx
  on public.verified_transactions (product_id);
drop index if exists public.verified_transactions_unique_pair;
create unique index if not exists verified_transactions_one_pending_product
  on public.verified_transactions (product_id) where status = 'pending';

alter table public.verified_transactions enable row level security;
revoke all on table public.verified_transactions from anon, authenticated;
grant select on table public.verified_transactions to authenticated;
drop policy if exists "participants read transactions" on public.verified_transactions;
create policy "participants read transactions"
  on public.verified_transactions for select to authenticated
  using (buyer_id = (select auth.uid()) or seller_id = (select auth.uid())::text);

-- A participant must still be able to read the product row in transaction history
-- after the product is marked sold and disappears from the public active listing.
drop policy if exists "read products in transactions" on public.products;
create policy "read products in transactions"
  on public.products for select to authenticated
  using (
    exists (
      select 1
      from public.verified_transactions vt
      where vt.product_id = products.id
        and (vt.buyer_id = (select auth.uid()) or vt.seller_id = (select auth.uid())::text)
    )
  );

-- Client-side direct writes to the transaction table are never allowed.
revoke insert, update, delete on table public.verified_transactions from anon, authenticated;

-- Expire stale holds and release their products. The product row is locked first,
-- so this function is serialized with request/confirm/cancel operations.
-- Keep the maintenance routine in a non-exposed schema. Only its owner
-- (the migration/cron owner) can execute it directly. The public transaction
-- RPCs invoke it only after validating the authenticated caller.
create schema if not exists luxe_internal;
revoke all on schema luxe_internal from public, anon, authenticated;

create or replace function luxe_internal.expire_stale_verified_transactions()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id text;
  v_rows integer;
  v_total integer := 0;
begin
  for v_product_id in
    select distinct vt.product_id
    from public.verified_transactions vt
    where vt.status = 'pending' and vt.expires_at <= now()
    order by vt.product_id
  loop
    perform 1 from public.products p where p.id = v_product_id for update;

    update public.verified_transactions vt
    set status = 'cancelled', cancelled_at = coalesce(vt.cancelled_at, now()), cancelled_by = null
    where vt.product_id = v_product_id
      and vt.status = 'pending'
      and vt.expires_at <= now();

    get diagnostics v_rows = row_count;
    if v_rows > 0 then
      update public.products p
      set availability = 'available'
      where p.id = v_product_id
        and p.status = 'active'
        and p.availability = 'reserved';
      v_total := v_total + v_rows;
    end if;
  end loop;

  return v_total;
end;
$$;
revoke all on function luxe_internal.expire_stale_verified_transactions() from public, anon, authenticated;

create index if not exists verified_transactions_pending_expiry_idx
  on public.verified_transactions (expires_at, product_id) where status = 'pending';

drop function if exists public.expire_stale_verified_transactions();

-- Run the expiry sweep automatically once per minute. pg_cron is available on
-- the linked Supabase project but is not currently installed there.
create extension if not exists pg_cron;
select cron.unschedule(jobid)
from cron.job
where jobname = 'luxe-market-expire-pending-transactions';

select cron.schedule(
  'luxe-market-expire-pending-transactions',
  '* * * * *',
  'select luxe_internal.expire_stale_verified_transactions();'
);

create or replace function public.request_verified_transaction(p_product_id text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_seller_id text;
  v_status text;
  v_availability text;
  v_transaction_id uuid;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  perform luxe_internal.expire_stale_verified_transactions();

  select p.seller_id, p.status, p.availability
  into v_seller_id, v_status, v_availability
  from public.products p
  where p.id = p_product_id
  for update;

  if not found or v_status <> 'active' or v_availability <> 'available' then
    raise exception 'product_unavailable';
  end if;
  if v_seller_id = v_user_id::text then
    raise exception 'cannot_buy_own_listing';
  end if;

  -- Only listings owned by a real, registered seller account can enter the
  -- two-party workflow. This prevents seeded/demo seller IDs from being held
  -- by an RPC call when no authenticated seller can ever confirm the sale.
  if v_seller_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
    raise exception 'seller_account_required';
  end if;

  if not exists (
    select 1
    from public.user_profiles up
    where up.user_id = v_seller_id::uuid
      and up.account_role = 'seller'
  ) then
    raise exception 'seller_account_required';
  end if;

  insert into public.verified_transactions (product_id, buyer_id, seller_id, status, expires_at)
  values (p_product_id, v_user_id, v_seller_id, 'pending', now() + interval '72 hours')
  returning id into v_transaction_id;

  update public.products p
  set availability = 'reserved'
  where p.id = p_product_id and p.status = 'active' and p.availability = 'available';

  if not found then
    raise exception 'product_unavailable';
  end if;

  return v_transaction_id;
end;
$$;
revoke all on function public.request_verified_transaction(text) from public, anon;
grant execute on function public.request_verified_transaction(text) to authenticated;

create or replace function public.confirm_verified_transaction(p_transaction_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_product_id text;
  v_product_status text;
  v_product_availability text;
  v_transaction public.verified_transactions%rowtype;
  v_buyer_confirmed_at timestamptz;
  v_seller_confirmed_at timestamptz;
  v_result text;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  select vt.product_id into v_product_id
  from public.verified_transactions vt
  where vt.id = p_transaction_id;
  if not found then
    raise exception 'transaction_not_found';
  end if;

  select p.status, p.availability
  into v_product_status, v_product_availability
  from public.products p
  where p.id = v_product_id
  for update;
  if not found then
    raise exception 'product_not_found';
  end if;

  select vt.* into v_transaction
  from public.verified_transactions vt
  where vt.id = p_transaction_id
  for update;
  if not found then
    raise exception 'transaction_not_found';
  end if;
  if v_user_id <> v_transaction.buyer_id and v_user_id::text <> v_transaction.seller_id then
    raise exception 'not_a_participant';
  end if;
  if v_transaction.status <> 'pending' then
    raise exception 'transaction_not_pending';
  end if;

  if v_transaction.expires_at <= now() then
    update public.verified_transactions
    set status = 'cancelled', cancelled_at = coalesce(cancelled_at, now()), cancelled_by = null
    where id = p_transaction_id;
    update public.products
    set availability = 'available'
    where id = v_product_id and status = 'active' and availability = 'reserved';
    return 'cancelled';
  end if;

  if v_product_status <> 'active' or v_product_availability <> 'reserved' then
    raise exception 'product_state_conflict';
  end if;

  if v_user_id = v_transaction.buyer_id then
    update public.verified_transactions
    set buyer_confirmed_at = coalesce(buyer_confirmed_at, now())
    where id = p_transaction_id
    returning buyer_confirmed_at, seller_confirmed_at
    into v_buyer_confirmed_at, v_seller_confirmed_at;
  elsif v_user_id::text = v_transaction.seller_id then
    update public.verified_transactions
    set seller_confirmed_at = coalesce(seller_confirmed_at, now())
    where id = p_transaction_id
    returning buyer_confirmed_at, seller_confirmed_at
    into v_buyer_confirmed_at, v_seller_confirmed_at;
  else
    raise exception 'not_a_participant';
  end if;

  if v_buyer_confirmed_at is not null and v_seller_confirmed_at is not null then
    update public.verified_transactions
    set status = 'verified', verified_at = coalesce(verified_at, now())
    where id = p_transaction_id and status = 'pending';

    update public.products
    set status = 'sold', availability = 'sold'
    where id = v_product_id and status = 'active' and availability = 'reserved';

    if not found then
      raise exception 'product_state_conflict';
    end if;
    v_result := 'verified';
  else
    v_result := 'pending';
  end if;

  return v_result;
end;
$$;
revoke all on function public.confirm_verified_transaction(uuid) from public, anon;
grant execute on function public.confirm_verified_transaction(uuid) to authenticated;

create or replace function public.cancel_verified_transaction(p_transaction_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_product_id text;
  v_transaction public.verified_transactions%rowtype;
begin
  if v_user_id is null then
    raise exception 'login_required';
  end if;

  select vt.product_id into v_product_id
  from public.verified_transactions vt
  where vt.id = p_transaction_id;
  if not found then
    raise exception 'transaction_not_found';
  end if;

  perform 1 from public.products p where p.id = v_product_id for update;
  if not found then
    raise exception 'product_not_found';
  end if;

  select vt.* into v_transaction
  from public.verified_transactions vt
  where vt.id = p_transaction_id
  for update;

  if v_user_id <> v_transaction.buyer_id and v_user_id::text <> v_transaction.seller_id then
    raise exception 'not_a_participant';
  end if;
  if v_transaction.status <> 'pending' then
    raise exception 'transaction_not_pending';
  end if;

  update public.verified_transactions
  set status = 'cancelled', cancelled_at = coalesce(cancelled_at, now()), cancelled_by = v_user_id
  where id = p_transaction_id;

  update public.products
  set availability = 'available'
  where id = v_product_id and status = 'active' and availability = 'reserved';

  return 'cancelled';
end;
$$;
revoke all on function public.cancel_verified_transaction(uuid) from public, anon;
grant execute on function public.cancel_verified_transaction(uuid) to authenticated;

-- Reset client write privileges to the intended columns only. In particular,
-- sellers cannot set products.status or products.availability directly.
revoke insert on table public.products from authenticated;
revoke insert (title, brand, category_slug, condition, price_thb, seller_id, image_path)
  on table public.products from authenticated;
grant insert (title, brand, category_slug, condition, price_thb, seller_id, image_path)
  on table public.products to authenticated;

revoke update on table public.products from authenticated;
revoke update (title, brand, category_slug, condition, price_thb, image_path, availability)
  on table public.products from authenticated;
grant update (title, brand, category_slug, condition, price_thb, image_path)
  on table public.products to authenticated;

alter table public.products
  alter column status set default 'active';

drop policy if exists "create own product" on public.products;
create policy "create own product"
  on public.products for insert to authenticated
  with check (
    seller_id = (select auth.uid())::text
    and status = 'active'
    and image_path like (select auth.uid())::text || '/%'
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
    and exists (
      select 1 from public.sellers s where s.id = (select auth.uid())::text
    )
  );

drop policy if exists "update own product" on public.products;
create policy "update own product"
  on public.products for update to authenticated
  using (
    seller_id = (select auth.uid())::text
    and availability = 'available'
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
    and exists (
      select 1 from public.sellers s where s.id = (select auth.uid())::text
    )
  )
  with check (
    seller_id = (select auth.uid())::text
    and availability = 'available'
    and (image_path is null or image_path like (select auth.uid())::text || '/%')
    and exists (
      select 1 from public.user_profiles up
      where up.user_id = (select auth.uid()) and up.account_role = 'seller'
    )
    and exists (
      select 1 from public.sellers s where s.id = (select auth.uid())::text
    )
  );

-- The legacy deposit/slip workflow is deprecated. Keep bookings as historical data.
revoke all on function public.booking_action(uuid, text, integer, text, text) from public, anon, authenticated;

-- This is a trigger function, not an RPC endpoint. The existing trigger keeps working
-- after the function's direct EXECUTE privilege is revoked from client roles.
revoke all on function public.on_new_message() from public, anon, authenticated;
revoke all on function public.limit_pending_products() from public, anon, authenticated;
revoke all on function public.review_edited_product() from public, anon, authenticated;

-- Trigger functions are not RPC endpoints; client roles need no direct EXECUTE.
revoke all on function public.limit_pending_products() from public, anon, authenticated;
revoke all on function public.review_edited_product() from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 4. Analytics tables/RPCs used by the current Next.js pages.
--    Visitor IDs are browser-generated, so these counts are indicative, not fraud-proof.
-- -----------------------------------------------------------------------------
create table if not exists public.product_view_sessions (
  id bigint generated always as identity primary key,
  product_id text not null references public.products(id) on delete cascade,
  visitor_id uuid not null,
  viewed_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique (product_id, visitor_id, viewed_on)
);
create index if not exists product_view_sessions_product_day_idx
  on public.product_view_sessions (product_id, viewed_on);
alter table public.product_view_sessions enable row level security;
revoke all on table public.product_view_sessions from anon, authenticated;

create or replace function public.record_product_view(p_product_id text, p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  if not exists (
    select 1 from public.products p where p.id = p_product_id and p.status = 'active'
  ) then raise exception 'product_unavailable'; end if;
  insert into public.product_view_sessions (product_id, visitor_id)
  values (p_product_id, p_visitor_id)
  on conflict (product_id, visitor_id, viewed_on) do nothing;
end;
$$;
revoke all on function public.record_product_view(text, uuid) from public, anon, authenticated;
grant execute on function public.record_product_view(text, uuid) to anon, authenticated;

create or replace function public.get_product_view_count(p_product_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.product_view_sessions where product_id = p_product_id
$$;
revoke all on function public.get_product_view_count(text) from public, anon, authenticated;
grant execute on function public.get_product_view_count(text) to anon, authenticated;

create table if not exists public.product_click_sessions (
  id bigint generated always as identity primary key,
  product_id text not null references public.products(id) on delete cascade,
  visitor_id uuid not null,
  clicked_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique (product_id, visitor_id, clicked_on)
);
create index if not exists product_click_sessions_product_day_idx
  on public.product_click_sessions (product_id, clicked_on);
alter table public.product_click_sessions enable row level security;
revoke all on table public.product_click_sessions from anon, authenticated;

create or replace function public.record_product_click(p_product_id text, p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  if not exists (
    select 1 from public.products p where p.id = p_product_id and p.status = 'active'
  ) then raise exception 'product_unavailable'; end if;
  insert into public.product_click_sessions (product_id, visitor_id)
  values (p_product_id, p_visitor_id)
  on conflict (product_id, visitor_id, clicked_on) do nothing;
end;
$$;
revoke all on function public.record_product_click(text, uuid) from public, anon, authenticated;
grant execute on function public.record_product_click(text, uuid) to anon, authenticated;

create or replace function public.get_product_click_count(p_product_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.product_click_sessions where product_id = p_product_id
$$;
revoke all on function public.get_product_click_count(text) from public, anon, authenticated;
grant execute on function public.get_product_click_count(text) to anon, authenticated;

create table if not exists public.site_visit_sessions (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  visited_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique (visitor_id, visited_on)
);
alter table public.site_visit_sessions enable row level security;
revoke all on table public.site_visit_sessions from anon, authenticated;

create or replace function public.record_site_visit(p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  insert into public.site_visit_sessions (visitor_id)
  values (p_visitor_id)
  on conflict (visitor_id, visited_on) do nothing;
end;
$$;
revoke all on function public.record_site_visit(uuid) from public, anon, authenticated;
grant execute on function public.record_site_visit(uuid) to anon, authenticated;

create or replace function public.get_site_visit_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.site_visit_sessions
$$;
revoke all on function public.get_site_visit_count() from public, anon, authenticated;
grant execute on function public.get_site_visit_count() to anon, authenticated;

create or replace function public.get_seller_verified_sales(p_seller_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.verified_transactions
  where seller_id = p_seller_id and status = 'verified'
$$;
revoke all on function public.get_seller_verified_sales(text) from public, anon, authenticated;
grant execute on function public.get_seller_verified_sales(text) to anon, authenticated;

create or replace function public.get_marketplace_analytics()
returns table (site_visits bigint, product_views bigint, product_clicks bigint, verified_sales bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (
    select 1 from public.user_profiles up
    where up.user_id = auth.uid() and up.account_role = 'admin'
  ) then
    raise exception 'admin_only';
  end if;
  return query select
    (select count(*) from public.site_visit_sessions),
    (select count(*) from public.product_view_sessions),
    (select count(*) from public.product_click_sessions),
    (select count(*) from public.verified_transactions where status = 'verified');
end;
$$;
revoke all on function public.get_marketplace_analytics() from public, anon, authenticated;
grant execute on function public.get_marketplace_analytics() to authenticated;

-- No automatic admin account is created by this migration. Admin assignment is a
-- separate owner-only operation after the intended account UUID has been verified.
