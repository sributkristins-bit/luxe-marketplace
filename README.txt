LUXE MARKET transaction seller-account guard

Replace only this file in the separate working copy:
supabase/migrations/20261224152846_harden_two_party_transactions.sql

This adds a database-side guard to request_verified_transaction(): the seller must have a UUID account ID and a matching user_profiles row with account_role = 'seller'. It prevents demo/seed seller IDs such as s1/s2/s3 from being reserved by direct RPC calls when there is no authenticated seller who can confirm the transaction.

Local file replacement only. Do not apply or push this migration to the hosted database without explicit approval.
