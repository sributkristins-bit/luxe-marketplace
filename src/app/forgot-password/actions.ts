"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function sendPasswordReset(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email || email.length > 320 || !email.includes("@")) {
    redirect("/forgot-password?message=invalid");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect("/forgot-password?message=config");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  callback.searchParams.set("next", "/reset-password");

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: callback.toString(),
  });

  if (error?.code === "over_email_send_rate_limit" || error?.status === 429) {
    redirect("/forgot-password?message=rate_limited");
  }
  redirect("/forgot-password?message=" + (error ? "failed" : "sent"));
}
