-- LUXE MARKET production extensions (non-custodial P2P marketplace)
-- Apply after schema.sql, step4c.sql and step5.sql. Review on a staging project first.

-- Private account roles and seller contact details.
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  account_role text not null default 'buyer' check (account_role in ('buyer','seller','admin')),
  display_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.user_profiles enable row level security;
revoke all on public.user_profiles from anon, authenticated;
grant select, insert, update on public.user_profiles to authenticated;
drop policy if exists "profile owner read" on public.user_profiles;
create policy "profile owner read" on public.user_profiles for select to authenticated using (user_id = auth.uid());
drop policy if exists "profile owner insert" on public.user_profiles;
create policy "profile owner insert" on public.user_profiles for insert to authenticated with check (user_id = auth.uid() and account_role in ('buyer','seller'));
drop policy if exists "profile owner update" on public.user_profiles;
create policy "profile owner update" on public.user_profiles for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and account_role in ('buyer','seller'));

drop policy if exists "create own seller" on public.sellers;
create policy "create own seller" on public.sellers for insert to authenticated
with check (id=auth.uid()::text);

-- Seller storefront. Public fields only; phone/email stay in private profile.
alter table public.sellers add column if not exists store_slug text;
alter table public.sellers add column if not exists bio text not null default '';
alter table public.sellers add column if not exists avatar_path text;
alter table public.sellers add column if not exists banner_path text;
alter table public.sellers add column if not exists updated_at timestamptz not null default now();
grant select (store_slug, bio, avatar_path, banner_path) on public.sellers to anon, authenticated;
create unique index if not exists sellers_store_slug_unique on public.sellers(store_slug) where store_slug is not null;
alter table public.sellers drop constraint if exists sellers_store_slug_format;
alter table public.sellers add constraint sellers_store_slug_format
  check (store_slug is null or store_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$');
alter table public.sellers drop constraint if exists sellers_bio_length;
alter table public.sellers add constraint sellers_bio_length check (char_length(bio) <= 500);

grant insert (id, display_name, province, joined_year, store_slug) on public.sellers to authenticated;
grant update (display_name, province, store_slug, bio, avatar_path, banner_path, updated_at) on public.sellers to authenticated;
drop policy if exists "update own seller storefront" on public.sellers;
create policy "update own seller storefront" on public.sellers for update to authenticated
  using (id = auth.uid()::text)
  with check (id = auth.uid()::text
    and (avatar_path is null or avatar_path like auth.uid()::text || '/%')
    and (banner_path is null or banner_path like auth.uid()::text || '/%'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('seller-assets','seller-assets',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=5242880,
  allowed_mime_types=array['image/jpeg','image/png','image/webp'];
drop policy if exists "seller assets upload own" on storage.objects;
create policy "seller assets upload own" on storage.objects for insert to authenticated
with check (bucket_id='seller-assets' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "seller assets update own" on storage.objects;
create policy "seller assets update own" on storage.objects for update to authenticated
using (bucket_id='seller-assets' and (storage.foldername(name))[1]=auth.uid()::text)
with check (bucket_id='seller-assets' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "seller assets public read" on storage.objects;
create policy "seller assets public read" on storage.objects for select to anon, authenticated
using (bucket_id='seller-assets');

-- Disable the legacy deposit/slip workflow. Direct P2P payment is handled outside the platform.
revoke all on function public.booking_action(uuid, text, integer, text, text) from public, anon, authenticated;

-- Two-party transaction confirmation. This is NOT payment verification.
create table if not exists public.verified_transactions (
  id uuid primary key default gen_random_uuid(),
  reference_id text not null unique default ('LM-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,12))),
  product_id text not null references public.products(id) on delete restrict,
  buyer_id uuid not null references auth.users(id) on delete restrict,
  seller_id text not null references public.sellers(id) on delete restrict,
  status text not null default 'pending' check (status in ('pending','verified','cancelled','disputed')),
  buyer_confirmed_at timestamptz,
  seller_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  check (buyer_id::text <> seller_id)
);
create index if not exists verified_transactions_buyer_idx on public.verified_transactions(buyer_id, created_at desc);
create index if not exists verified_transactions_seller_idx on public.verified_transactions(seller_id, created_at desc);
create index if not exists verified_transactions_product_idx on public.verified_transactions(product_id);
create unique index if not exists verified_transactions_unique_pair on public.verified_transactions(product_id,buyer_id) where status in ('pending','verified');
alter table public.verified_transactions enable row level security;
revoke all on public.verified_transactions from anon, authenticated;
grant select on public.verified_transactions to authenticated;
drop policy if exists "participants read transactions" on public.verified_transactions;
create policy "participants read transactions" on public.verified_transactions for select to authenticated
using (buyer_id=auth.uid() or seller_id=auth.uid()::text);

create or replace function public.request_verified_transaction(p_product_id text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); seller text; current_status text; new_id uuid;
begin
  if me is null then raise exception 'login_required'; end if;
  select p.seller_id, p.status into seller, current_status
    from public.products p where p.id=p_product_id and p.availability in ('available','reserved');
  if seller is null or current_status <> 'active' then raise exception 'product_unavailable'; end if;
  if seller=me::text then raise exception 'cannot_buy_own_listing'; end if;
  insert into public.verified_transactions(product_id,buyer_id,seller_id)
  values(p_product_id,me,seller) returning id into new_id;
  return new_id;
end $$;

create or replace function public.confirm_verified_transaction(p_transaction_id uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); t public.verified_transactions; result text;
begin
  if me is null then raise exception 'login_required'; end if;
  select * into t from public.verified_transactions where id=p_transaction_id for update;
  if t.id is null or t.status <> 'pending' then raise exception 'transaction_not_pending'; end if;
  if me=t.buyer_id then
    update public.verified_transactions set buyer_confirmed_at=coalesce(buyer_confirmed_at,now())
      where id=t.id;
  elsif me::text=t.seller_id then
    update public.verified_transactions set seller_confirmed_at=coalesce(seller_confirmed_at,now())
      where id=t.id;
  else raise exception 'not_a_participant';
  end if;
  update public.verified_transactions
    set status='verified', verified_at=now()
    where id=t.id and buyer_confirmed_at is not null and seller_confirmed_at is not null;
  select status into result from public.verified_transactions where id=t.id;
  return result;
end $$;
revoke all on function public.request_verified_transaction(text) from public, anon;
revoke all on function public.confirm_verified_transaction(uuid) from public, anon;
grant execute on function public.request_verified_transaction(text) to authenticated;
grant execute on function public.confirm_verified_transaction(uuid) to authenticated;

-- Minimal product view analytics: one count per anonymous browser session, product and day.
create table if not exists public.product_view_sessions (
  id bigint generated always as identity primary key,
  product_id text not null references public.products(id) on delete cascade,
  visitor_id uuid not null,
  viewed_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique(product_id, visitor_id, viewed_on)
);
create index if not exists product_view_sessions_product_day_idx on public.product_view_sessions(product_id, viewed_on);
alter table public.product_view_sessions enable row level security;
revoke all on public.product_view_sessions from anon, authenticated;

create or replace function public.record_product_view(p_product_id text, p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  if not exists(select 1 from public.products where id=p_product_id and status='active') then
    raise exception 'product_unavailable';
  end if;
  insert into public.product_view_sessions(product_id,visitor_id)
  values(p_product_id,p_visitor_id) on conflict(product_id,visitor_id,viewed_on) do nothing;
end $$;
revoke all on function public.record_product_view(text,uuid) from public;
grant execute on function public.record_product_view(text,uuid) to anon, authenticated;

create or replace function public.get_product_view_count(p_product_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.product_view_sessions where product_id=p_product_id
$$;
revoke all on function public.get_product_view_count(text) from public;
grant execute on function public.get_product_view_count(text) to anon, authenticated;

-- Public seller store statistics count only mutually confirmed records.
create or replace function public.get_seller_verified_sales(p_seller_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.verified_transactions
  where seller_id=p_seller_id and status='verified'
$$;
revoke all on function public.get_seller_verified_sales(text) from public;
grant execute on function public.get_seller_verified_sales(text) to anon, authenticated;


-- Create account profile and seller row from trusted signup metadata.
create or replace function public.handle_new_marketplace_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare role_name text := coalesce(new.raw_user_meta_data->>'account_role','buyer');
declare shop_name text := nullif(trim(new.raw_user_meta_data->>'shop_name'),'');
declare province_name text := nullif(trim(new.raw_user_meta_data->>'province'),'');
declare slug_name text := coalesce(nullif(trim(both '-' from lower(regexp_replace(coalesce(shop_name, 'seller'), '[^a-zA-Z0-9]+', '-', 'g'))),''),'seller') || '-' || substr(new.id::text,1,6);
begin
  if role_name not in ('buyer','seller') then role_name := 'buyer'; end if;
  insert into public.user_profiles(user_id,account_role,display_name,phone)
  values(new.id,role_name,coalesce(new.raw_user_meta_data->>'display_name',shop_name),new.raw_user_meta_data->>'phone')
  on conflict(user_id) do nothing;
  if role_name='seller' then
    insert into public.sellers(id,display_name,province,joined_year,store_slug)
    values(new.id::text,coalesce(shop_name,'ร้านค้าใหม่'),coalesce(province_name,'ไม่ระบุ'),extract(year from now())::int,slug_name)
    on conflict(id) do nothing;
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created_marketplace on auth.users;
create trigger on_auth_user_created_marketplace after insert on auth.users
for each row execute function public.handle_new_marketplace_user();


-- Separate product-card click metric, deduplicated per anonymous session/day.
create table if not exists public.product_click_sessions (
  id bigint generated always as identity primary key,
  product_id text not null references public.products(id) on delete cascade,
  visitor_id uuid not null,
  clicked_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique(product_id, visitor_id, clicked_on)
);
create index if not exists product_click_sessions_product_day_idx on public.product_click_sessions(product_id, clicked_on);
alter table public.product_click_sessions enable row level security;
revoke all on public.product_click_sessions from anon, authenticated;
create or replace function public.record_product_click(p_product_id text, p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  if not exists(select 1 from public.products where id=p_product_id and status='active') then
    raise exception 'product_unavailable';
  end if;
  insert into public.product_click_sessions(product_id,visitor_id)
  values(p_product_id,p_visitor_id) on conflict(product_id,visitor_id,clicked_on) do nothing;
end $$;
create or replace function public.get_product_click_count(p_product_id text)
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.product_click_sessions where product_id=p_product_id
$$;
revoke all on function public.record_product_click(text,uuid), public.get_product_click_count(text) from public;
grant execute on function public.record_product_click(text,uuid), public.get_product_click_count(text) to anon, authenticated;


-- Site-wide anonymous sessions (one count per browser session/day).
create table if not exists public.site_visit_sessions (
  id bigint generated always as identity primary key,
  visitor_id uuid not null,
  visited_on date not null default (now() at time zone 'utc')::date,
  created_at timestamptz not null default now(),
  unique(visitor_id, visited_on)
);
alter table public.site_visit_sessions enable row level security;
revoke all on public.site_visit_sessions from anon, authenticated;
create or replace function public.record_site_visit(p_visitor_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_visitor_id is null then raise exception 'visitor_required'; end if;
  insert into public.site_visit_sessions(visitor_id)
  values(p_visitor_id) on conflict(visitor_id,visited_on) do nothing;
end $$;
create or replace function public.get_site_visit_count()
returns bigint language sql stable security definer set search_path = '' as $$
  select count(*) from public.site_visit_sessions
$$;
revoke all on function public.record_site_visit(uuid), public.get_site_visit_count() from public;
grant execute on function public.record_site_visit(uuid), public.get_site_visit_count() to anon, authenticated;


create or replace function public.get_marketplace_analytics()
returns table(site_visits bigint, product_views bigint, product_clicks bigint, verified_sales bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists(select 1 from public.user_profiles where user_id=auth.uid() and account_role='admin') then
    raise exception 'admin_only';
  end if;
  return query select
    (select count(*) from public.site_visit_sessions),
    (select count(*) from public.product_view_sessions),
    (select count(*) from public.product_click_sessions),
    (select count(*) from public.verified_transactions where status='verified');
end $$;
revoke all on function public.get_marketplace_analytics() from public, anon;
grant execute on function public.get_marketplace_analytics() to authenticated;
