-- Restrict Admin Workspace write permissions to exact columns.
revoke update on public.product_reports from authenticated;
grant update (status, reviewed_at, reviewed_by) on public.product_reports to authenticated;
revoke insert on public.product_reports from authenticated;
grant insert (product_id, reporter_user_id, reason, details) on public.product_reports to authenticated;

drop policy if exists "users create own product reports" on public.product_reports;
create policy "users create own product reports"
  on public.product_reports for insert to authenticated
  with check (
    reporter_user_id = (select auth.uid())
    and status = 'open'
    and reviewed_at is null
    and reviewed_by is null
    and exists (
      select 1 from public.products p
      where p.id = product_id
        and p.seller_id <> (select auth.uid())::text
        and p.status = 'active'
    )
  );

revoke insert on public.admin_transaction_notes from authenticated;
grant insert (transaction_id, author_user_id, note) on public.admin_transaction_notes to authenticated;

revoke insert on public.admin_audit_logs from authenticated;
grant insert (actor_user_id, action, target_type, target_id, summary) on public.admin_audit_logs to authenticated;
