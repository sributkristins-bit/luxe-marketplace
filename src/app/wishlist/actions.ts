"use server";

import { revalidatePath } from "next/cache";
import { createAuthClient } from "@/lib/auth";

export async function toggleWishlist(productId: string): Promise<{ ok: boolean; saved?: boolean; reason?: string }> {
  if (!productId || productId.length > 80) return { ok: false, reason: "invalid" };
  const supabase = await createAuthClient();
  if (!supabase) return { ok: false, reason: "config" };
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (typeof userId !== "string") return { ok: false, reason: "login" };

  const existing = await supabase.from("wishlist_items").select("id").eq("user_id", userId).eq("product_id", productId).maybeSingle();
  if (existing.error) return { ok: false, reason: "failed" };

  if (existing.data) {
    const { error } = await supabase.from("wishlist_items").delete().eq("id", existing.data.id).eq("user_id", userId);
    if (error) return { ok: false, reason: "failed" };
    revalidatePath("/wishlist");
    revalidatePath("/", "layout");
    return { ok: true, saved: false };
  }

  const { error } = await supabase.from("wishlist_items").insert({ user_id: userId, product_id: productId });
  if (error) return { ok: false, reason: "failed" };
  revalidatePath("/wishlist");
  revalidatePath("/", "layout");
  return { ok: true, saved: true };
}
