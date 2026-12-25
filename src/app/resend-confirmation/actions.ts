"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function resendSignupConfirmation(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!email || email.length > 320 || !email.includes("@")) {
    redirect("/resend-confirmation?message=invalid");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect("/resend-confirmation?message=config");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callback = new URL("/auth/callback", siteUrl);
  callback.searchParams.set("role", "buyer");

  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: callback.toString() },
  });

  redirect("/resend-confirmation?message=" + (error ? "failed" : "sent"));
}
