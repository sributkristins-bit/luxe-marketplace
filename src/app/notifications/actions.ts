"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

async function getUser() {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (typeof userId !== "string") redirect("/login");
  return { supabase, userId };
}

export async function markNotificationRead(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/notifications");
  const { supabase, userId } = await getUser();
  const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", userId);
  if (error) redirect("/notifications?message=failed");
  revalidatePath("/notifications");
  redirect("/notifications");
}

export async function markAllNotificationsRead() {
  const { supabase, userId } = await getUser();
  const { error } = await supabase.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
  if (error) redirect("/notifications?message=failed");
  revalidatePath("/notifications");
  redirect("/notifications");
}


export async function openNotification(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/notifications");

  const { supabase, userId } = await getUser();
  const { data: notification, error: readError } = await supabase
    .from("notifications")
    .select("href")
    .eq("id", id)
    .eq("user_id", userId)
    .maybeSingle();

  if (readError || !notification) redirect("/notifications?message=failed");

  const destination = typeof notification.href === "string"
    && notification.href.startsWith("/")
    && !notification.href.startsWith("//")
    ? notification.href
    : "/";

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) redirect("/notifications?message=failed");
  revalidatePath("/notifications");
  redirect(destination);
}
