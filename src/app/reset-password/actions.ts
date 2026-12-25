"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function updatePassword(form: FormData) {
  const password = String(form.get("password") ?? "");
  const confirmPassword = String(form.get("confirmPassword") ?? "");

  if (password.length < 8) redirect("/reset-password?message=short_password");
  if (password !== confirmPassword) redirect("/reset-password?message=password_mismatch");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) redirect("/reset-password?message=expired");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect("/reset-password?message=failed");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("account_role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  redirect(profile?.account_role === "admin" ? "/admin" : "/products");
}
