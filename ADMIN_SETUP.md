# LUXE MARKET — Admin account setup

The /admin route checks the signed-in user's own public.user_profiles.account_role on the server. Missing authentication, profile rows, or query errors never grant access.

## Current database state at implementation time

Supabase returned one Auth user and no rows in public.user_profiles. The account email was not assumed or disclosed, and no account was promoted automatically. Confirm the owner's exact login email before granting administrator access.

## Grant access to the confirmed owner account

1. The trusted owner must first sign up and sign in through LUXE MARKET.
2. In Supabase Dashboard, open SQL Editor.
3. Replace OWNER_LOGIN_EMAIL below with the exact email belonging to the site owner.
4. Run the query only after verifying that email.

    insert into public.user_profiles (user_id, account_role, display_name)
    select
      id,
      'admin',
      coalesce(
        nullif(raw_user_meta_data ->> 'display_name', ''),
        nullif(raw_user_meta_data ->> 'full_name', ''),
        split_part(email, '@', 1)
      )
    from auth.users
    where lower(email) = lower('OWNER_LOGIN_EMAIL')
    on conflict (user_id) do update
    set account_role = 'admin',
        updated_at = now();

5. Sign out and sign in again. The Header will show the Admin link after the account role is recognized.

Never expose an Admin registration option in the public signup form. Do not grant the role based only on account creation order, a client-side flag, or user-editable metadata.

## Current Admin features

- /admin: protected dashboard with live aggregate metrics.
- /admin/analytics: protected aggregate analytics view.
- Product moderation, member management, individual transaction review, and reports are marked unavailable until their admin-only RLS policies and server-side actions are implemented.
