# LUXE MARKET — Admin access and workspace

The Admin workspace is available at `/admin`. It checks the signed-in user's own `public.user_profiles.account_role` on the server, and the database repeats the Admin check through a private RLS helper.

## One-time owner setup

At the time this workspace was added, Supabase had one Auth user and no `public.user_profiles` rows. The existing account was not automatically promoted because the account owner must be verified first.

1. The site owner signs in through LUXE MARKET once. The normal sign-in flow creates the member profile.
2. In Supabase Dashboard → SQL Editor, replace `OWNER_LOGIN_EMAIL` with the exact email of the site owner.
3. Verify the email carefully, then run:

    update public.user_profiles p
    set account_role = 'admin',
        updated_at = now()
    from auth.users u
    where p.user_id = u.id
      and lower(u.email) = lower('OWNER_LOGIN_EMAIL');

    -- If no profile row exists yet, use this instead:
    insert into public.user_profiles (user_id, account_role, display_name)
    select
      u.id,
      'admin',
      coalesce(
        nullif(u.raw_user_meta_data ->> 'display_name', ''),
        nullif(u.raw_user_meta_data ->> 'full_name', ''),
        split_part(u.email, '@', 1)
      )
    from auth.users u
    where lower(u.email) = lower('OWNER_LOGIN_EMAIL')
    on conflict (user_id) do update
    set account_role = 'admin',
        updated_at = now();

4. Sign out, sign in again, and open `/admin`. The normal site navigation will show the Admin link only for an Admin account.

Never expose an Admin role option in public registration. Do not grant Admin based only on account creation order or user-editable Auth metadata.

## Work available inside the website

- **Overview:** live aggregate traffic, product views, pending listings, and open reports.
- **Products:** review pending listings and publish or hide them.
- **Members:** view member roles and change buyer/seller roles; promote additional Admins. The active Admin cannot change their own role, and the final Admin cannot be demoted.
- **Transactions:** view two-party transaction records, set an internal review status, and add private Admin notes. This does not mark a payment as received and does not replace buyer/seller confirmation.
- **Reports:** receive reports submitted from product pages and mark them in review, resolved, or dismissed.
- **Activity log:** inspect changes made through the Admin workspace.

The following actions remain intentionally outside this first Admin workspace: deleting Auth accounts, viewing chat message content, verifying identity documents/authenticity, and handling payments or escrow. Those need additional privacy, safety, and payment-provider controls.
