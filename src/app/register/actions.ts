"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

type Role = "buyer" | "seller";
const providers = ["google", "facebook", "line"] as const;

export async function registerWithEmail(form: FormData) {
  const role = String(form.get("role")) as Role;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const displayName = String(form.get("displayName") ?? "").trim();
  const shopName = String(form.get("shopName") ?? "").trim();
  const province = String(form.get("province") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();

  if (!["buyer", "seller"].includes(role) || !email.includes("@") || password.length < 8) {
    redirect(`/register/${role === "seller" ? "seller" : "buyer"}?message=invalid`);
  }

  if (role === "seller" && (shopName.length < 2 || province.length < 2)) {
    redirect("/register/seller?message=invalid");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect(`/register/${role}?message=config`);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  callback.searchParams.set("role", role);

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        account_role: role,
        display_name: displayName || shopName || email.split("@")[0],
        shop_name: role === "seller" ? shopName : null,
        province: role === "seller" ? province : null,
        phone: phone || null,
      },
      emailRedirectTo: callback.toString(),
    },
  });

  if (error) redirect(`/register/${role}?message=failed`);

  // หากสมัครแล้วมี Session ให้สร้าง Profile ทันที
  if (data.session && data.user) {
    const { error: profileError } = await supabase.rpc("ensure_marketplace_profile", {
      p_role: role,
      p_display_name: displayName || shopName || email.split("@")[0],
      p_shop_name: role === "seller" ? shopName : null,
      p_province: role === "seller" ? province : null,
      p_phone: phone || null,
    });

    if (profileError) redirect(`/register/${role}?message=profile_failed`);

    redirect(role === "seller" ? "/sell" : "/products");
  }

  // หากต้องยืนยันอีเมล จะสร้าง Profile ใน Auth Callback หลังยืนยัน
  redirect(`/register/${role}?message=check_email`);
}

export async function startSocialRegistration(form: FormData) {
  const role = String(form.get("role")) as Role;
  const provider = String(form.get("provider"));
  const shopName = String(form.get("shopName") ?? "").trim();
  const province = String(form.get("province") ?? "").trim();

  if (!["buyer", "seller"].includes(role) || !providers.includes(provider as typeof providers[number])) {
    redirect("/register/buyer?message=provider");
  }

  if (role === "seller" && (shopName.length < 2 || province.length < 2)) {
    redirect("/register/seller?message=invalid");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect(`/register/${role}?message=config`);

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  callback.searchParams.set("role", role);

  if (role === "seller") {
    callback.searchParams.set("shop", shopName);
    callback.searchParams.set("province", province);
  }

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: provider as never,
    options: { redirectTo: callback.toString() },
  });

  if (error || !data.url) redirect(`/register/${role}?message=provider`);
  redirect(data.url);
}

export async function startSocialLogin(form: FormData) {
  const provider = String(form.get("provider"));

  if (!providers.includes(provider as typeof providers[number])) {
    redirect("/login?message=provider");
  }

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
