drop policy if exists "admin update transaction review" on public.verified_transactions;
create policy "admin update transaction review"
  on public.verified_transactions
  for update
  to authenticated
  using ((select private.is_admin()))
  with check (
    (select private.is_admin())
    and (
      admin_reviewed_by is null
      or admin_reviewed_by = (select auth.uid())
    )
  );
