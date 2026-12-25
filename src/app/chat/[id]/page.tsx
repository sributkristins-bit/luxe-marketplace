import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { sendMessage } from "../actions";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ImageInput } from "@/components/ImageInput";
import { SubmitButton } from "@/components/SubmitButton";
import { createAuthClient } from "@/lib/auth";
import { availabilityLabel, formatThb } from "@/lib/format";
import type { Availability } from "@/types";

const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";
const primary = "bg-ink px-6 py-3 text-sm text-ivory hover:bg-charcoal";

const errors: Record<string, string> = {
  empty: "พิมพ์ข้อความหรือเลือกรูปก่อนส่ง",
  image: "เลือกรูป JPG, PNG หรือ WEBP ขนาดไม่เกิน 5 MB",
  upload: "อัปโหลดรูปไม่สำเร็จ (ห้องแชทละไม่เกิน 60 รูป)",
  fast: "ส่งเร็วเกินไป รอสักครู่",
  failed: "ส่งไม่สำเร็จ ลองใหม่อีกครั้ง",
};
type Message = { id: number; sender_id: string; body: string; image_path: string | null; is_system: boolean; created_at: string };

export default async function ChatPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub;
  if (!supabase || !userId) redirect("/login");

  const { data: chat } = await supabase
    .from("conversations")
    .select("product_id, seller_id, product:products(title, brand, price_thb, availability), seller:sellers(display_name)")
    .eq("id", id)
    .maybeSingle();
  if (!chat) notFound();

  const history = await supabase.from("messages").select("id, sender_id, body, image_path, is_system, created_at").eq("conversation_id", id).order("id", { ascending: false }).limit(100);
  if (history.error) throw new Error("อ่านแชทไม่สำเร็จ ตรวจว่ารัน step5.sql แล้ว");
  const messages = (history.data as Message[]).reverse();

  // รูปในแชทเป็นส่วนตัว ใช้ลิงก์ชั่วคราว 1 ชั่วโมง
  const paths = messages.flatMap((m) => (m.image_path ? [m.image_path] : []));
  const signed = paths.length ? (await supabase.storage.from("chat-images").createSignedUrls(paths, 3600)).data ?? [] : [];
  const urls = new Map(signed.map((s) => [s.path, s.signedUrl] as const));

  const isSeller = chat.seller_id === userId;
  const product = chat.product as unknown as { title: string; brand: string; price_thb: number; availability: Availability } | null;
  const seller = chat.seller as unknown as { display_name: string } | null;

  return (
    <section className="mx-auto w-full max-w-2xl px-3 py-6 sm:px-4 sm:py-8">
      <AutoRefresh />
      <Link href="/chat" className="text-sm underline underline-offset-8">แชททั้งหมด</Link>
      <h1 className="mt-4 break-words font-display text-2xl sm:text-3xl">{isSeller ? "ลูกค้า" : seller?.display_name}</h1>
      {product && (
        <p className="mt-2 text-sm">
          <Link href={`/products/${chat.product_id}`} className="underline underline-offset-4">{product.brand} · {product.title}</Link>
          <span className="text-muted"> · {formatThb(product.price_thb)} · {availabilityLabel[product.availability]}</span>
        </p>
      )}

      <div className="mt-5 border border-line bg-offwhite p-3 text-sm leading-7 sm:mt-6 sm:p-4">
        <p className="font-medium">การซื้อขายโดยตรง</p>
        <p className="mt-1 text-muted">LUXE MARKET ไม่รับฝากเงินหรือถือเงินแทนคู่ค้า ผู้ซื้อและผู้ขายตกลงวิธีชำระเงินและการส่งมอบกันโดยตรง โปรดตรวจสอบข้อมูลคู่ค้าและสินค้าให้รอบคอบก่อนชำระเงิน</p>
        <Link href="/transactions" className="mt-2 inline-block underline underline-offset-4">ดูการยืนยันการซื้อขาย</Link>
      </div>

      {message && errors[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{errors[message]}</p>}

      {/* flex-col-reverse ทำให้กล่องเลื่อนไปที่ข้อความล่าสุดเอง */}
      <div className="mt-4 flex h-[min(55dvh,34rem)] min-h-[280px] flex-col-reverse overflow-y-auto overscroll-contain border border-line p-3 sm:min-h-[360px] sm:p-4">
        <ol className="space-y-3">
          {messages.length === 0 && <li className="text-center text-sm text-muted">เริ่มพูดคุยได้เลย</li>}
          {messages.map((m) => {
            const mine = m.sender_id === userId;
            const url = m.image_path ? urls.get(m.image_path) : undefined;
            return (
              <li key={m.id} className={m.is_system ? "text-center" : mine ? "flex justify-end" : "flex justify-start"}>
                <div className={`inline-block max-w-[88%] break-words px-3 py-2 text-sm sm:max-w-[80%] sm:px-4 ${m.is_system ? "border border-line text-muted" : mine ? "bg-ink text-ivory" : "bg-offwhite"}`}>
                  {m.body && <p className="whitespace-pre-wrap break-words">{m.body}</p>}
                  {url && (
                    <a href={url} target="_blank" rel="noreferrer">
                      <img src={url} alt="รูปในแชท" className="mt-1 max-h-64 max-w-full" />
                    </a>
                  )}
                  <time className="mt-1 block text-[10px] opacity-70">
                    {new Date(m.created_at).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Bangkok" })}
                  </time>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <form action={sendMessage.bind(null, id)} className="mt-3 grid gap-3">
        <textarea name="body" maxLength={1000} rows={2} placeholder="พิมพ์ข้อความ" aria-label="ข้อความ" className={field} />
        <label className="text-xs text-muted">แนบรูป (ไม่บังคับ)
          <ImageInput className={field} required={false} />
        </label>
        <SubmitButton className={`${primary} min-h-12 w-full sm:w-auto`}>ส่ง</SubmitButton>
      </form>
    </section>
  );
}
