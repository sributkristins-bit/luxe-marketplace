"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function saveSearch(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (typeof userId !== "string") redirect("/login");

  const read = (key: string) => String(form.get(key) ?? "").trim();
  const query = read("q").slice(0, 120);
  const brandInput = read("brand").slice(0, 80);
  if (brandInput === "__other__") redirect("/products?message=search_other_brand");
  const brand = brandInput || null;
  const category = read("category") || null;
  const condition = read("condition") || null;
  const minRaw = read("min"), maxRaw = read("max");
  const min = minRaw ? Number(minRaw) : null;
  const max = maxRaw ? Number(maxRaw) : null;
  if ((min !== null && (!Number.isSafeInteger(min) || min < 0)) ||
      (max !== null && (!Number.isSafeInteger(max) || max < 0)) ||
      (min !== null && max !== null && min > max)) redirect("/products?message=search_invalid");
  if (condition && !["new","excellent","very_good","good"].includes(condition)) redirect("/products?message=search_invalid");
  if (category && !/^[a-z0-9-]{1,40}$/.test(category)) redirect("/products?message=search_invalid");

  const name = (query || brand || category || "สินค้าทั้งหมด").slice(0, 80);
  const { error } = await supabase.from("saved_searches").insert({
    user_id: userId, name, query: query || null, brand, category_slug: category,
    condition: condition || null, min_price: min, max_price: max,
  });
  if (error) redirect("/products?message=search_failed");
  revalidatePath("/saved-searches");
  redirect("/saved-searches?message=saved");
}

export async function deleteSavedSearch(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/saved-searches");
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (typeof userId !== "string") redirect("/login");
  const { error } = await supabase.from("saved_searches").delete().eq("id", id).eq("user_id", userId);
  if (error) redirect("/saved-searches?message=failed");
  revalidatePath("/saved-searches");
  redirect("/saved-searches");
}
