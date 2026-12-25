import { createAuthClient } from "@/lib/auth";

/**
 * Checks the signed-in user's role using the user's own profile row.
 * This helper is intended for Server Components and server-side routes only.
 * Missing config, claims, profile rows, and query errors all fail closed.
 */
export async function getAdminContext() {
  const supabase = await createAuthClient();
  if (!supabase) {
    return { supabase: null, userId: null, isAdmin: false, isSeller: false, accountRole: null as string | null, displayName: null as string | null };
  }

  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = !authError && typeof auth?.claims?.sub === "string"
    ? auth.claims.sub
    : null;

  if (!userId) {
    return { supabase, userId: null, isAdmin: false, isSeller: false, accountRole: null as string | null, displayName: null as string | null };
  }

  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("account_role, display_name")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) {
    return { supabase, userId, isAdmin: false, isSeller: false, accountRole: null as string | null, displayName: null as string | null };
  }

  return {
    supabase,
    userId,
    isAdmin: profile?.account_role === "admin",
    isSeller: profile?.account_role === "seller",
    accountRole: profile?.account_role ?? null,
    displayName: profile?.display_name ?? null,
  };
}
