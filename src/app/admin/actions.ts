"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";

async function requireAdmin() {
  const context = await getAdminContext();
  if (!context.supabase || !context.userId) redirect("/login?message=admin_login");
  if (!context.isAdmin) redirect("/?message=admin_only");
  return { supabase: context.supabase, userId: context.userId };
}

async function audit(
  supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"],
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  summary: string,
) {
  const { error } = await supabase.from("admin_audit_logs").insert({
    actor_user_id: actorId,
    action,
    target_type: targetType,
    target_id: targetId,
    summary,
  });
  return !error;
}

function adminUrl(tab: string, message: string) {
  return `/admin?tab=${encodeURIComponent(tab)}&message=${encodeURIComponent(message)}`;
}

export async function updateProductStatus(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = String(form.get("id") ?? "").trim();
  const status = String(form.get("status") ?? "");
  if (!id || id.length > 80 || !["pending", "active", "hidden"].includes(status)) {
    redirect(adminUrl("products", "action_failed"));
  }

  const { data: current, error: readError } = await supabase
    .from("products")
    .select("id,title,status,availability")
    .eq("id", id)
    .maybeSingle();

  if (readError || !current) redirect(adminUrl("products", "action_failed"));
  if (status === "active" && current.availability === "sold") {
    redirect(adminUrl("products", "sold_cannot_publish"));
  }

  const { data, error } = await supabase
    .from("products")
    .update({ status })
    .eq("id", id)
    .select("id,title,status")
    .maybeSingle();

  if (error || !data) redirect(adminUrl("products", "action_failed"));

  const logged = await audit(
    supabase,
    userId,
    "product.status_changed",
    "product",
    id,
    `เปลี่ยนสถานะประกาศ “${String(data.title).slice(0, 100)}” เป็น ${status}`,
  );

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${encodeURIComponent(id)}`);
  revalidatePath("/admin");
  redirect(adminUrl("products", logged ? "product_saved" : "saved_audit_warning"));
}

export async function updateTransactionReviewStatus(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = String(form.get("id") ?? "").trim();
  const reviewStatus = String(form.get("reviewStatus") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(id) || !["normal", "under_review", "resolved"].includes(reviewStatus)) {
    redirect(adminUrl("transactions", "action_failed"));
  }

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("verified_transactions")
    .update({
      admin_review_status: reviewStatus,
      admin_reviewed_at: reviewStatus === "normal" ? null : now,
      admin_reviewed_by: reviewStatus === "normal" ? null : userId,
    })
    .eq("id", id)
    .select("id,reference_id,admin_review_status")
    .maybeSingle();

  if (error || !data) redirect(adminUrl("transactions", "action_failed"));

  const logged = await audit(
    supabase,
    userId,
    "transaction.review_status_changed",
    "verified_transaction",
    id,
    `อัปเดตสถานะตรวจสอบภายในของ ${data.reference_id} เป็น ${reviewStatus}`,
  );

  revalidatePath("/admin");
  revalidatePath("/transactions");
  redirect(adminUrl("transactions", logged ? "transaction_saved" : "saved_audit_warning"));
}

export async function addTransactionNote(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = String(form.get("id") ?? "").trim();
  const note = String(form.get("note") ?? "").trim();

  if (!/^[0-9a-f-]{36}$/i.test(id) || note.length < 1 || note.length > 1000) {
    redirect(adminUrl("transactions", "note_failed"));
  }

  const { error } = await supabase.from("admin_transaction_notes").insert({
    transaction_id: id,
    author_user_id: userId,
    note,
  });

  if (error) redirect(adminUrl("transactions", "note_failed"));

  await audit(
    supabase,
    userId,
    "transaction.note_added",
    "verified_transaction",
    id,
    "เพิ่มบันทึกภายในรายการซื้อขาย",
  );

  revalidatePath("/admin");
  redirect(adminUrl("transactions", "note_saved"));
}

export async function updateProductReportStatus(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const id = String(form.get("id") ?? "").trim();
  const status = String(form.get("status") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(id) || !["open", "in_review", "resolved", "dismissed"].includes(status)) {
    redirect(adminUrl("reports", "action_failed"));
  }

  const { data, error } = await supabase
    .from("product_reports")
    .update({
      status,
      reviewed_at: status === "open" ? null : new Date().toISOString(),
      reviewed_by: status === "open" ? null : userId,
    })
    .eq("id", id)
    .select("id,product_id,status")
    .maybeSingle();

  if (error || !data) redirect(adminUrl("reports", "action_failed"));

  const logged = await audit(
    supabase,
    userId,
    "product_report.status_changed",
    "product_report",
    id,
    `อัปเดตสถานะรายงานสินค้า ${data.product_id} เป็น ${status}`,
  );

  revalidatePath("/admin");
  redirect(adminUrl("reports", logged ? "report_saved" : "saved_audit_warning"));
}

export async function updateMemberRole(form: FormData) {
  const { supabase, userId } = await requireAdmin();
  const targetUserId = String(form.get("userId") ?? "").trim();
  const nextRole = String(form.get("role") ?? "");

  if (!/^[0-9a-f-]{36}$/i.test(targetUserId) || !["buyer", "seller", "admin"].includes(nextRole)) {
    redirect(adminUrl("members", "member_role_failed"));
  }
  if (targetUserId === userId) {
    redirect(adminUrl("members", "member_self_change_blocked"));
  }

  const { data: target, error: targetError } = await supabase
    .from("user_profiles")
    .select("user_id,account_role,display_name")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (targetError || !target) redirect(adminUrl("members", "member_role_failed"));
  if (target.account_role === nextRole) redirect(adminUrl("members", "member_role_same"));

  if (nextRole === "seller") {
    const { data: seller, error: sellerError } = await supabase
      .from("sellers")
      .select("id")
      .eq("id", targetUserId)
      .maybeSingle();
    if (sellerError || !seller) redirect(adminUrl("members", "member_seller_setup_required"));
  }

  if (target.account_role === "admin" && nextRole !== "admin") {
    const { count, error: countError } = await supabase
      .from("user_profiles")
      .select("user_id", { count: "exact", head: true })
      .eq("account_role", "admin");
    if (countError || (count ?? 0) <= 1) {
      redirect(adminUrl("members", "member_last_admin_blocked"));
    }
  }

  const { error } = await supabase
    .from("user_profiles")
    .update({ account_role: nextRole })
    .eq("user_id", targetUserId);

  if (error) redirect(adminUrl("members", "member_role_failed"));

  const roleLabel = nextRole === "admin" ? "ผู้ดูแล" : nextRole === "seller" ? "ผู้ขาย" : "ผู้ซื้อ";
  const logged = await audit(
    supabase,
    userId,
    "member.role_changed",
    "user_profile",
    targetUserId,
    `เปลี่ยนบทบาท ${target.display_name ?? targetUserId.slice(0, 8)} เป็น ${roleLabel}`,
  );

  revalidatePath("/admin");
  redirect(adminUrl("members", logged ? "member_role_saved" : "saved_audit_warning"));
}
