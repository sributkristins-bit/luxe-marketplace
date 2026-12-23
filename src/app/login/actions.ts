"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

function read(form: FormData) {
  return {
    email: String(form.get("email") ?? "").trim(),
    password: String(form.get("password") ?? ""),
  };
}

export async function signIn(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { error } = await supabase.auth.signInWithPassword(read(form));
  if (error) redirect("/login?message=login_failed");
  redirect("/login");
}

export async function signUp(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const values = read(form);
  if (values.password.length < 8) redirect("/login?message=short_password");
  const { data, error } = await supabase.auth.signUp(values);
  if (error) redirect("/login?message=signup_failed");
  // ไม่มี session = โปรเจกต์ยังเปิดการยืนยันอีเมลอยู่
  redirect(data.session ? "/login" : "/login?message=check_email");
}

export async function signOut() {
  const supabase = await createAuthClient();
  await supabase?.auth.signOut();
  redirect("/login?message=signed_out");
}
