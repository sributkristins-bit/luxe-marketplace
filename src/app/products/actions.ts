"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createAuthClient } from "@/lib/auth";

const allowedReasons = [
  "suspected_counterfeit",
  "misleading_information",
  "prohibited_item",
  "wrong_category",
  "other",
] as const;

export async function submitProductReport(productId: string, form: FormData) {
  if (!productId || productId.length > 80) redirect("/products?message=report_failed");

  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = !authError && typeof auth?.claims?.sub === "string" ? auth.claims.sub : null;
  if (!userId) redirect("/login");

  const reason = String(form.get("reason") ?? "");
  const details = String(form.get("details") ?? "").trim().slice(0, 1000);
  if (!allowedReasons.includes(reason as typeof allowedReasons[number])) {
    redirect(`/products/${encodeURIComponent(productId)}?message=report_failed`);
  }

  const { error } = await supabase.from("product_reports").insert({
    product_id: productId,
    reporter_user_id: userId,
    reason,
    details,
  });

  if (error) {
    redirect(`/products/${encodeURIComponent(productId)}?message=report_failed`);
  }

  revalidatePath("/admin");
  redirect(`/products/${encodeURIComponent(productId)}?message=report_submitted`);
}
