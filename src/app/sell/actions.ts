"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function createListing(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/sell?message=failed");
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const text = (name: string) => String(form.get(name) ?? "").trim();
  const title = text("title");
  const brand = text("brand");
  const price = Number(text("price"));
  const image = form.get("image");

  if (title.length < 3 || !brand || !Number.isInteger(price) || price <= 0 || price > 100000000) {
    redirect("/sell?message=invalid");
  }
  if (!(image instanceof File) || !extensions[image.type] || image.size > 5 * 1024 * 1024) {
    redirect("/sell?message=image");
  }

  const { data: seller, error: findError } = await supabase.from("sellers").select("id").eq("id", userId).maybeSingle();
  if (findError) redirect("/sell?message=failed");
  if (!seller) {
    const displayName = text("shop");
    const province = text("province");
    if (displayName.length < 2 || province.length < 2) redirect("/sell?message=invalid");
    const { error } = await supabase.from("sellers").insert({ id: userId, display_name: displayName, province });
    if (error) redirect("/sell?message=failed");
  }

  const path = `${userId}/${randomUUID()}.${extensions[image.type]}`;
  const upload = await supabase.storage.from("product-images").upload(path, image, { contentType: image.type });
  if (upload.error) redirect("/sell?message=upload");

  const { error } = await supabase.from("products").insert({
    title,
    brand,
    category_slug: text("category"),
    condition: text("condition"),
    price_thb: price,
    seller_id: userId,
    image_path: path,
  });
  if (error) redirect(error.message.includes("pending_limit") ? "/sell?message=limit" : "/sell?message=failed");
  redirect("/sell?message=submitted");
}
