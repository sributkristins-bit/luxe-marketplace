"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

async function signedIn() {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");
  return supabase;
}

export async function startChat(productId: string, book: boolean) {
  const supabase = await signedIn();
  const { data: id, error } = await supabase.rpc("start_chat", { pid: productId });
  if (error || !id) {
    const reason = ["own_product", "demo_seller"].find((r) => error?.message.includes(r)) ?? "failed";
    redirect(`/chat?message=${reason}`);
  }
  if (book) {
    // ถ้ามีการจองค้างอยู่แล้ว ฟังก์ชันจะปฏิเสธ หน้าแชทจะแสดงสถานะปัจจุบันเอง
    await supabase.rpc("booking_action", { cid: id, act: "request" });
  }
  redirect(`/chat/${id}`);
}

/** อัปโหลดรูปเข้าโฟลเดอร์ของห้องแชท คืน null ถ้าไม่ได้เลือกรูป */
async function uploadImage(supabase: Awaited<ReturnType<typeof signedIn>>, chatId: string, file: FormDataEntryValue | null) {
  if (!(file instanceof File) || file.size === 0) return null;
  const back = `/chat/${encodeURIComponent(chatId)}`;
  if (!extensions[file.type] || file.size > 5 * 1024 * 1024) redirect(`${back}?message=image`);
  const path = `${chatId}/${randomUUID()}.${extensions[file.type]}`;
  const { error } = await supabase.storage.from("chat-images").upload(path, file, { contentType: file.type });
  if (error) redirect(`${back}?message=upload`);
  return path;
}

export async function sendMessage(chatId: string, form: FormData) {
  const supabase = await signedIn();
  const back = `/chat/${encodeURIComponent(chatId)}`;
  const body = String(form.get("body") ?? "").trim().slice(0, 1000);
  const image = await uploadImage(supabase, chatId, form.get("image"));
  if (!body && !image) redirect(`${back}?message=empty`);
  const { error } = await supabase.from("messages").insert({ conversation_id: chatId, body, image_path: image });
  if (error) redirect(`${back}?message=${error.message.includes("too_fast") ? "fast" : "failed"}`);
  revalidatePath(back);
  redirect(back);
}

export async function bookingAction(chatId: string, act: string, form: FormData) {
  const supabase = await signedIn();
  const back = `/chat/${encodeURIComponent(chatId)}`;
  let slip: string | null = null;
  if (act === "slip") {
    slip = await uploadImage(supabase, chatId, form.get("image"));
    if (!slip) redirect(`${back}?message=image`);
  }
  const { error } = await supabase.rpc("booking_action", {
    cid: chatId,
    act,
    amount: act === "accept" ? Math.trunc(Number(form.get("amount"))) : null,
    info: act === "accept" ? String(form.get("info") ?? "") : null,
    slip,
  });
  if (error) redirect(`${back}?message=booking`);
  revalidatePath("/", "layout");
  redirect(back);
}
