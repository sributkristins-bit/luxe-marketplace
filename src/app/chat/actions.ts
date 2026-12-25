"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

async function signedIn() {
  const supabase = await createAuthClient();
  if (!supabase) redirect("/login?message=config");

  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) redirect("/login");

  return supabase;
}

/** Open or reuse a chat. The legacy booking/deposit workflow is no longer used. */
export async function startChat(productId: string) {
  const supabase = await signedIn();
  const { data: id, error } = await supabase.rpc("start_chat", { pid: productId });

  if (error || !id) {
    const reason = ["own_product", "demo_seller"].find((value) => error?.message.includes(value)) ?? "failed";
    redirect(`/chat?message=${reason}`);
  }

  redirect(`/chat/${id}`);
}

/** Upload an image into the chat folder. Returns null when no file was selected. */
async function uploadImage(
  supabase: Awaited<ReturnType<typeof signedIn>>,
  chatId: string,
  file: FormDataEntryValue | null,
) {
  if (!(file instanceof File) || file.size === 0) return null;

  const back = `/chat/${encodeURIComponent(chatId)}`;
  if (!extensions[file.type] || file.size > 5 * 1024 * 1024) {
    redirect(`${back}?message=image`);
  }

  const path = `${chatId}/${randomUUID()}.${extensions[file.type]}`;
  const { error } = await supabase.storage.from("chat-images").upload(path, file, {
    contentType: file.type,
  });

  if (error) redirect(`${back}?message=upload`);
  return path;
}

export async function sendMessage(chatId: string, form: FormData) {
  const supabase = await signedIn();
  const back = `/chat/${encodeURIComponent(chatId)}`;
  const body = String(form.get("body") ?? "").trim().slice(0, 1000);
  const image = await uploadImage(supabase, chatId, form.get("image"));

  if (!body && !image) redirect(`${back}?message=empty`);

  const { error } = await supabase.from("messages").insert({
    conversation_id: chatId,
    body,
    image_path: image,
  });

  if (error) {
    redirect(`${back}?message=${error.message.includes("too_fast") ? "fast" : "failed"}`);
  }

  revalidatePath(back);
  redirect(back);
}
