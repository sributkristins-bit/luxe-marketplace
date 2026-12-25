-- Allow an authorized Admin to manage only account_role on user profiles.
drop policy if exists "admin update member roles" on public.user_profiles;
create policy "admin update member roles"
  on public.user_profiles
  for update
  to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

grant update (account_role) on public.user_profiles to authenticated;
