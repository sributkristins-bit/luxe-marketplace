"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

const providers = ["google"] as const;

export async function registerWithEmail(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const displayName = String(form.get("displayName") ?? "").trim();

  if (!email.includes("@") || password.length < 8) redirect("/register/buyer?message=invalid");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/register/buyer?message=config");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { account_role: "buyer", display_name: displayName || email.split("@")[0] },
      emailRedirectTo: callback.toString(),
    },
  });

  if (error) redirect("/register/buyer?message=failed");
  if (data.session && data.user) {
    const { error: profileError } = await supabase.rpc("ensure_marketplace_profile", {
      p_role: "buyer",
      p_display_name: displayName || email.split("@")[0],
      p_shop_name: null,
      p_province: null,
      p_phone: null,
    });
    if (profileError) redirect("/register/buyer?message=profile_failed");
    redirect("/products");
  }
  redirect("/register/buyer?message=check_email");
}

export async function startSocialRegistration(form: FormData) {
  const provider = String(form.get("provider"));
  if (!providers.includes(provider as typeof providers[number])) redirect("/register/buyer?message=provider");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/register/buyer?message=config");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as never,
    options: { redirectTo: callback.toString() },
  });
  if (error || !data.url) redirect("/register/buyer?message=provider");
  redirect(data.url);
}

export async function startSocialLogin(form: FormData) {
  const provider = String(form.get("provider"));
  if (!providers.includes(provider as typeof providers[number])) redirect("/login?message=provider");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as never,
    options: { redirectTo: callback.toString() },
  });
  if (error || !data.url) redirect("/login?message=provider");
  redirect(data.url);
}
