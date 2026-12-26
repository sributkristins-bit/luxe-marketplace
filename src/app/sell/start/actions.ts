"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function applyForSeller(form: FormData) {
  const shopName = String(form.get("shopName") ?? "").trim();
  const displayName = String(form.get("displayName") ?? "").trim();
  const province = String(form.get("province") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const accepted = form.get("confirmInformation") === "on";

  if (!accepted || shopName.length < 2 || displayName.length < 2 || province.length < 2 || phone.length < 8) {
    redirect("/sell/start?message=invalid");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?next=/sell/start");

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login?next=/sell/start");

  const { data, error } = await supabase.rpc("apply_for_seller", {
    p_shop_name: shopName,
    p_display_name: displayName,
    p_province: province,
    p_phone: phone,
  });

  if (error) {
    const message = error.message.includes("invalid_seller_details") ? "invalid" : "failed";
    redirect(`/sell/start?message=${message}`);
  }

  if (data === "admin") redirect("/admin");
  redirect("/sell?message=seller_enabled");
}
