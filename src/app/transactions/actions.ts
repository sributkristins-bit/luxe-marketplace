"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export async function requestTransaction(productId: string) {
  if (!productId || productId.length > 80) {
    redirect("/products?message=transaction_failed");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  const { error } = await supabase.rpc("request_verified_transaction", {
    p_product_id: productId,
  });

  if (error) {
    const message = error.message.includes("product_unavailable")
      ? "product_unavailable"
      : "transaction_failed";
    redirect(`/products/${encodeURIComponent(productId)}?message=${message}`);
  }

  revalidatePath("/transactions");
  revalidatePath("/sell");
  revalidatePath(`/products/${encodeURIComponent(productId)}`);
  redirect("/transactions?message=requested");
}

export async function confirmTransaction(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/transactions?message=failed");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  const { data, error } = await supabase.rpc("confirm_verified_transaction", {
    p_transaction_id: id,
  });
  if (error) redirect("/transactions?message=failed");

  revalidatePath("/transactions");
  revalidatePath("/sell");
  revalidatePath("/products");

  if (data === "verified") redirect("/transactions?message=verified");
  if (data === "cancelled") redirect("/transactions?message=expired");
  redirect("/transactions?message=confirmed");
}

export async function cancelTransaction(form: FormData) {
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) redirect("/transactions?message=failed");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims?.sub) redirect("/login");

  const { error } = await supabase.rpc("cancel_verified_transaction", {
    p_transaction_id: id,
  });
  if (error) redirect("/transactions?message=failed");

  revalidatePath("/transactions");
  revalidatePath("/sell");
  revalidatePath("/products");
  redirect("/transactions?message=cancelled");
}


export async function submitSellerReview(form: FormData) {
  const transactionId = String(form.get("transactionId") ?? "");
  const rating = Number(form.get("rating"));
  const comment = String(form.get("comment") ?? "").trim().slice(0, 500);
  if (!/^[0-9a-f-]{36}$/i.test(transactionId) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    redirect("/transactions?message=review_failed");
  }

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (typeof userId !== "string") redirect("/login");

  const { data: transaction, error: transactionError } = await supabase
    .from("verified_transactions")
    .select("id,buyer_id,seller_id,status")
    .eq("id", transactionId)
    .maybeSingle();
  if (transactionError || !transaction || transaction.buyer_id !== userId || transaction.status !== "verified") {
    redirect("/transactions?message=review_failed");
  }

  const { error } = await supabase.from("seller_reviews").insert({
    transaction_id: transactionId,
    seller_id: transaction.seller_id,
    author_user_id: userId,
    rating,
    comment,
  });
  if (error) redirect("/transactions?message=review_failed");

  revalidatePath("/transactions");
  revalidatePath(`/sellers/${transaction.seller_id}`);
  redirect("/transactions?message=review_added");
}
