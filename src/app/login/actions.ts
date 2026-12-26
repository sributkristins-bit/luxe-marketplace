"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

function read(form: FormData) {
  return {
    email: String(form.get("email") ?? "").trim().toLowerCase(),
    password: String(form.get("password") ?? ""),
  };
}

async function ensureProfile(
  supabase: NonNullable<Awaited<ReturnType<typeof createAuthClient>>>,
  user: { id: string; email?: string; user_metadata?: Record<string, unknown> },
  fallbackRole: "buyer" | "seller" = "buyer",
) {
  const metadata = user.user_metadata ?? {};
  const role = metadata.account_role === "seller" ? "seller" : fallbackRole;

  return supabase.rpc("ensure_marketplace_profile", {
    p_role: role,
    p_display_name: String(
      metadata.display_name ?? metadata.full_name ?? metadata.name ?? user.email?.split("@")[0] ?? "สมาชิก"
    ),
    p_shop_name: role === "seller" ? String(metadata.shop_name ?? "") : null,
    p_province: role === "seller" ? String(metadata.province ?? "") : null,
    p_phone: String(metadata.phone ?? ""),
  });
}

export async function signIn(form: FormData) {
  const next = String(form.get("next") ?? "");
  const safeNext = next === "/sell/start" ? next : "";
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data, error } = await supabase.auth.signInWithPassword(read(form));
  if (error || !data.user) redirect("/login?message=login_failed");

  // Repair a missing Marketplace profile without overwriting an existing Admin role.
  const { data: accountRole, error: profileError } = await ensureProfile(supabase, data.user);
  if (profileError) redirect("/login?message=profile_failed");

  if (accountRole === "admin") redirect("/admin");
  if (safeNext) redirect(safeNext);
  redirect(accountRole === "seller" ? "/sell" : "/products");
}

export async function signUp(form: FormData) {
  const next = String(form.get("next") ?? "");
  const safeNext = next === "/sell/start" ? next : "";
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const values = read(form);
  if (values.password.length < 8) redirect("/login?message=short_password");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  callback.searchParams.set("role", "buyer");
  if (safeNext) callback.searchParams.set("next", safeNext);

  const { data, error } = await supabase.auth.signUp({
    ...values,
    options: {
      data: {
        account_role: "buyer",
        display_name: values.email.split("@")[0],
      },
      emailRedirectTo: callback.toString(),
    },
  });

  if (error) redirect("/login?message=signup_failed");

  if (data.session && data.user) {
    const { error: profileError } = await ensureProfile(supabase, data.user, "buyer");
    if (profileError) redirect("/login?message=profile_failed");
    redirect(safeNext || "/products");
  }

  redirect("/login?message=check_email");
}

export async function signOut() {
  const supabase = await createAuthClient();
  await supabase?.auth.signOut();
  redirect("/login?message=signed_out");
}
