-- LUXE MARKET Admin Workspace
-- Adds server-verified admin permissions, moderation queues, report handling,
-- transaction review metadata, and an append-only audit trail.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select exists (
    select 1
    from public.user_profiles up
    where up.user_id = (select auth.uid())
      and up.account_role = 'admin'
  );
$function$;

revoke all on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

drop policy if exists "admin read all products" on public.products;
create policy "admin read all products"
  on public.products for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin moderate product status" on public.products;
create policy "admin moderate product status"
  on public.products for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

grant update (status) on public.products to authenticated;

drop policy if exists "admin read all profiles" on public.user_profiles;
create policy "admin read all profiles"
  on public.user_profiles for select to authenticated
  using ((select private.is_admin()));

alter table public.verified_transactions
  add column if not exists admin_review_status text not null default 'normal',
  add column if not exists admin_reviewed_at timestamptz,
  add column if not exists admin_reviewed_by uuid references auth.users(id) on delete set null;

alter table public.verified_transactions
  drop constraint if exists verified_transactions_admin_review_status_check;
alter table public.verified_transactions
  add constraint verified_transactions_admin_review_status_check
  check (admin_review_status in ('normal', 'under_review', 'resolved'));

drop policy if exists "admin read all transactions" on public.verified_transactions;
create policy "admin read all transactions"
  on public.verified_transactions for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin update transaction review" on public.verified_transactions;
create policy "admin update transaction review"
  on public.verified_transactions for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()) and admin_reviewed_by = (select auth.uid()));

grant update (admin_review_status, admin_reviewed_at, admin_reviewed_by)
  on public.verified_transactions to authenticated;

create table if not exists public.product_reports (
  id uuid primary key default gen_random_uuid(),
  product_id text not null references public.products(id) on delete cascade,
  reporter_user_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('suspected_counterfeit', 'misleading_information', 'prohibited_item', 'wrong_category', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'in_review', 'resolved', 'dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);
create index if not exists product_reports_status_created_idx on public.product_reports(status, created_at desc);
create index if not exists product_reports_reporter_idx on public.product_reports(reporter_user_id, created_at desc);
alter table public.product_reports enable row level security;
revoke all on table public.product_reports from anon, authenticated;
grant select, insert, update on table public.product_reports to authenticated;

drop policy if exists "users create own product reports" on public.product_reports;
create policy "users create own product reports"
  on public.product_reports for insert to authenticated
  with check (reporter_user_id = (select auth.uid()));

drop policy if exists "users read own product reports" on public.product_reports;
create policy "users read own product reports"
  on public.product_reports for select to authenticated
  using (reporter_user_id = (select auth.uid()));

drop policy if exists "admin read all product reports" on public.product_reports;
create policy "admin read all product reports"
  on public.product_reports for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin update product reports" on public.product_reports;
create policy "admin update product reports"
  on public.product_reports for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()) and (reviewed_by is null or reviewed_by = (select auth.uid())));

create table if not exists public.admin_transaction_notes (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.verified_transactions(id) on delete cascade,
  author_user_id uuid not null references auth.users(id) on delete restrict,
  note text not null check (char_length(trim(note)) between 1 and 1000),
  created_at timestamptz not null default now()
);
create index if not exists admin_transaction_notes_created_idx on public.admin_transaction_notes(transaction_id, created_at desc);
alter table public.admin_transaction_notes enable row level security;
revoke all on table public.admin_transaction_notes from anon, authenticated;
grant select, insert on table public.admin_transaction_notes to authenticated;

drop policy if exists "admin read transaction notes" on public.admin_transaction_notes;
create policy "admin read transaction notes"
  on public.admin_transaction_notes for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin create transaction notes" on public.admin_transaction_notes;
create policy "admin create transaction notes"
  on public.admin_transaction_notes for insert to authenticated
  with check ((select private.is_admin()) and author_user_id = (select auth.uid()));

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_user_id uuid not null references auth.users(id) on delete restrict,
  action text not null check (char_length(action) between 1 and 100),
  target_type text not null check (char_length(target_type) between 1 and 50),
  target_id text not null check (char_length(target_id) <= 100),
  summary text not null default '' check (char_length(summary) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists admin_audit_logs_created_idx on public.admin_audit_logs(created_at desc);
alter table public.admin_audit_logs enable row level security;
revoke all on table public.admin_audit_logs from anon, authenticated;
grant select, insert on table public.admin_audit_logs to authenticated;

drop policy if exists "admin read audit logs" on public.admin_audit_logs;
create policy "admin read audit logs"
  on public.admin_audit_logs for select to authenticated
  using ((select private.is_admin()));

drop policy if exists "admin write audit logs" on public.admin_audit_logs;
create policy "admin write audit logs"
  on public.admin_audit_logs for insert to authenticated
  with check ((select private.is_admin()) and actor_user_id = (select auth.uid()));
