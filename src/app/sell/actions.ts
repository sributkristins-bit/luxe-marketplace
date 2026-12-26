"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

type AuthClient = NonNullable<Awaited<ReturnType<typeof createAuthClient>>>;

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function requireSellerAccount(supabase: AuthClient, userId: string, destination: string) {
  const { data: profile, error: profileError } = await supabase
    .from("user_profiles")
    .select("account_role")
    .eq("user_id", userId)
    .maybeSingle();

  if (profileError) redirect(`${destination}?message=failed`);
  if (profile?.account_role !== "seller" && profile?.account_role !== "admin") redirect("/register/seller?message=seller_required");

  const { data: seller, error: sellerError } = await supabase
    .from("sellers")
    .select("id")
    .eq("id", userId)
    .maybeSingle();

  if (sellerError) redirect(`${destination}?message=failed`);
  if (!seller) redirect("/register/seller?message=seller_required");
}

export async function createListing(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/sell?message=failed");

  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  await requireSellerAccount(supabase, userId, "/sell");

  const text = (name: string) => String(form.get(name) ?? "").trim();
  const title = text("title");
  const brand = text("brand");
  const price = Number(text("price"));
  const image = form.get("image");
  const conditionNotes = text("conditionNotes").slice(0, 1000);
  const detailFiles = form.getAll("detailImages").filter((file): file is File => file instanceof File && file.size > 0);

  if (detailFiles.length > 4 || detailFiles.some((file) => !extensions[file.type] || file.size > 5 * 1024 * 1024)) redirect("/sell?message=image");
  if (title.length < 3 || title.length > 120 || !brand || brand.length > 60 ||
      !Number.isInteger(price) || price <= 0 || price > 100000000) {
    redirect("/sell?message=invalid");
  }
  if (!(image instanceof File) || !extensions[image.type] || image.size > 5 * 1024 * 1024) {
    redirect("/sell?message=image");
  }

  const path = `${userId}/${randomUUID()}.${extensions[image.type]}`;
  const upload = await supabase.storage.from("product-images").upload(path, image, {
    contentType: image.type,
  });
  if (upload.error) redirect("/sell?message=upload");

  const additionalPaths: string[] = [];
  for (const file of detailFiles) {
    const detailPath = `${userId}/${randomUUID()}.${extensions[file.type]}`;
    const detailUpload = await supabase.storage.from("product-images").upload(detailPath, file, { contentType: file.type });
    if (detailUpload.error) redirect("/sell?message=upload");
    additionalPaths.push(detailPath);
  }

  const { error } = await supabase.from("products").insert({
    title,
    brand,
    category_slug: text("category"),
    condition: text("condition"),
    price_thb: price,
    seller_id: userId,
    image_path: path,
    condition_notes: conditionNotes,
    additional_image_paths: additionalPaths,
  });

  if (error) {
    redirect(error.message.includes("pending_limit") ? "/sell?message=limit" : "/sell?message=failed");
  }

  revalidatePath("/sell");
  redirect("/sell?message=submitted");
}

export async function updateListing(id: string, form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/sell?message=failed");

  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");

  const back = `/sell/${encodeURIComponent(id)}`;
  await requireSellerAccount(supabase, userId, back);

  const text = (name: string) => String(form.get(name) ?? "").trim();
  const title = text("title");
  const brand = text("brand");
  const price = Number(text("price"));
  const image = form.get("image");
  const conditionNotes = text("conditionNotes").slice(0, 1000);
  const detailFiles = form.getAll("detailImages").filter((file): file is File => file instanceof File && file.size > 0);
  if (detailFiles.length > 4 || detailFiles.some((file) => !extensions[file.type] || file.size > 5 * 1024 * 1024)) redirect(`${back}?message=image`);

  if (title.length < 3 || title.length > 120 || !brand || brand.length > 60 ||
      !Number.isInteger(price) || price <= 0 || price > 100000000) {
    redirect(`${back}?message=invalid`);
  }

  const { data: existingItem, error: existingError } = await supabase.from("products")
    .select("additional_image_paths").eq("id", id).eq("seller_id", userId).maybeSingle();
  if (existingError || !existingItem) redirect(`${back}?message=failed`);
  const existingPaths = (existingItem.additional_image_paths ?? []) as string[];
  if (existingPaths.length + detailFiles.length > 4) redirect(`${back}?message=image_limit`);

  const changes: Record<string, string | number | string[]> = {
    title,
    brand,
    category_slug: text("category"),
    condition: text("condition"),
    price_thb: price,
    condition_notes: conditionNotes,
  };

  if (detailFiles.length) {
    const additionalPaths = [...existingPaths];
    for (const file of detailFiles) {
      const detailPath = `${userId}/${randomUUID()}.${extensions[file.type]}`;
      const detailUpload = await supabase.storage.from("product-images").upload(detailPath, file, { contentType: file.type });
      if (detailUpload.error) redirect(`${back}?message=upload`);
      additionalPaths.push(detailPath);
    }
    changes.additional_image_paths = additionalPaths;
  }

  if (image instanceof File && image.size > 0) {
    if (!extensions[image.type] || image.size > 5 * 1024 * 1024) redirect(`${back}?message=image`);
    const path = `${userId}/${randomUUID()}.${extensions[image.type]}`;
    const upload = await supabase.storage.from("product-images").upload(path, image, {
      contentType: image.type,
    });
    if (upload.error) redirect(`${back}?message=upload`);
    changes.image_path = path;
  }

  const { data, error } = await supabase
    .from("products")
    .update(changes)
    .eq("id", id)
    .eq("seller_id", userId)
    .select("status");

  if (error || !data?.length) redirect(`${back}?message=failed`);
  revalidatePath("/", "layout");
  redirect(data[0].status === "pending" ? "/sell?message=edited" : "/sell?message=saved");
}

export async function updateStorefront(form: FormData) {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/sell/store?message=config");

  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) redirect("/login");
  await requireSellerAccount(supabase, userId, "/sell/store");

  const name = String(form.get("name") ?? "").trim();
  const province = String(form.get("province") ?? "").trim();
  const bio = String(form.get("bio") ?? "").trim().slice(0, 500);
  const slugInput = String(form.get("slug") ?? "").trim().toLowerCase();
  const slug = slugInput || `store-${userId.slice(0, 8)}`;

  if (name.length < 2 || name.length > 50 || province.length < 2 || province.length > 50 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    redirect("/sell/store?message=invalid");
  }

  const imageTypes: Record<string, string> = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };
  const uploads: Record<string, string> = {};

  for (const [field, column] of [["avatar", "avatar_path"], ["banner", "banner_path"]] as const) {
    const file = form.get(field);
    if (!(file instanceof File) || file.size === 0) continue;
    if (!imageTypes[file.type] || file.size > 5 * 1024 * 1024) redirect("/sell/store?message=image");

    const path = `${userId}/${column}-${randomUUID()}.${imageTypes[file.type]}`;
    const { error } = await supabase.storage.from("seller-assets").upload(path, file, {
      contentType: file.type,
      upsert: false,
    });
    if (error) redirect("/sell/store?message=upload");
    uploads[column] = path;
  }

  const { error } = await supabase
    .from("sellers")
    .update({
      display_name: name,
      province,
      bio,
      store_slug: slug,
      updated_at: new Date().toISOString(),
      ...uploads,
    })
    .eq("id", userId);

  if (error) redirect(`/sell/store?message=${error.code === "23505" ? "slug_taken" : "failed"}`);
  revalidatePath("/sell/store");
  revalidatePath(`/store/${slug}`);
  redirect("/sell/store?message=saved");
}
