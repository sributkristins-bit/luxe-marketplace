import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { bookingAction, sendMessage } from "../actions";
import { AutoRefresh } from "@/components/AutoRefresh";
import { ImageInput } from "@/components/ImageInput";
import { SubmitButton } from "@/components/SubmitButton";
import { createAuthClient } from "@/lib/auth";
import { availabilityLabel, formatThb } from "@/lib/format";
import type { Availability } from "@/types";

const errors: Record<string, string> = {
  empty: "พิมพ์ข้อความหรือเลือกรูปก่อนส่ง",
  image: "เลือกรูป JPG, PNG หรือ WEBP ขนาดไม่เกิน 5 MB",
  upload: "อัปโหลดรูปไม่สำเร็จ (ห้องแชทละไม่เกิน 60 รูป)",
  fast: "ส่งเร็วเกินไป รอสักครู่",
  failed: "ส่งไม่สำเร็จ ลองใหม่อีกครั้ง",
  booking: "ทำรายการจองไม่ได้ สถานะอาจเปลี่ยนไปแล้ว หรือข้อมูลไม่ถูกต้อง",
};
const bookingLabel: Record<string, string> = {
  requested: "รอร้านรับคำขอจอง",
  awaiting_deposit: "รอผู้ซื้อโอนมัดจำ",
  slip_sent: "รอร้านตรวจสลิป",
  confirmed: "จองสำเร็จ",
};
const field = "mt-1 w-full min-w-0 border border-line bg-ivory px-3 py-3 text-base text-ink";
const primary = "bg-ink px-6 py-3 text-sm text-ivory hover:bg-charcoal";
const secondary = "border border-line px-6 py-3 text-sm";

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

  const [history, open] = await Promise.all([
    supabase.from("messages").select("id, sender_id, body, image_path, is_system, created_at").eq("conversation_id", id).order("id", { ascending: false }).limit(100),
    supabase.from("bookings").select("status, deposit_thb, pay_info").eq("conversation_id", id).in("status", Object.keys(bookingLabel)).maybeSingle(),
  ]);
  if (history.error || open.error) throw new Error("อ่านแชทไม่สำเร็จ ตรวจว่ารัน step5.sql แล้ว");
  const messages = (history.data as Message[]).reverse();
  const booking = open.data as { status: string; deposit_thb: number | null; pay_info: string | null } | null;

  // รูปในแชทเป็นส่วนตัว ใช้ลิงก์ชั่วคราว 1 ชั่วโมง
  const paths = messages.flatMap((m) => (m.image_path ? [m.image_path] : []));
  const signed = paths.length ? (await supabase.storage.from("chat-images").createSignedUrls(paths, 3600)).data ?? [] : [];
  const urls = new Map(signed.map((s) => [s.path, s.signedUrl] as const));

  const isSeller = chat.seller_id === userId;
  const product = chat.product as unknown as { title: string; brand: string; price_thb: number; availability: Availability } | null;
  const seller = chat.seller as unknown as { display_name: string } | null;
  const act = (name: string) => bookingAction.bind(null, id, name);

  return (
    <section className="mx-auto max-w-2xl px-4 py-8">
      <AutoRefresh />
      <Link href="/chat" className="text-sm underline underline-offset-8">แชททั้งหมด</Link>
      <h1 className="mt-4 font-display text-3xl">{isSeller ? "ลูกค้า" : seller?.display_name}</h1>
      {product && (
        <p className="mt-2 text-sm">
          <Link href={`/products/${chat.product_id}`} className="underline underline-offset-4">{product.brand} · {product.title}</Link>
          <span className="text-muted"> · {formatThb(product.price_thb)} · {availabilityLabel[product.availability]}</span>
        </p>
      )}

      <div className="mt-6 bg-offwhite p-5 text-sm">
        <p className="font-medium">การจอง: {booking ? bookingLabel[booking.status] : "ยังไม่มี"}</p>
        {booking?.deposit_thb && (
          <p className="mt-2 whitespace-pre-wrap break-words">มัดจำ {formatThb(booking.deposit_thb)}{"\n"}ช่องทางโอน: {booking.pay_info}</p>
        )}
        {booking?.status === "awaiting_deposit" && !isSeller && (
          <p className="mt-2 text-muted">เว็บไม่ได้ถือเงินหรือตรวจสอบร้าน ตรวจชื่อบัญชีและความน่าเชื่อถือก่อนโอน</p>
        )}

        {!booking && !isSeller && product?.availability === "available" && (
          <form action={act("request")} className="mt-3"><SubmitButton className={primary}>ขอจองสินค้า</SubmitButton></form>
        )}
        {booking?.status === "requested" && isSeller && (
          <form action={act("accept")} className="mt-3 grid gap-3">
            <label>ยอดมัดจำ (บาท)
              <input type="number" name="amount" required min={1} max={product?.price_thb} className={field} />
            </label>
            <label>ช่องทางโอน (ธนาคาร/พร้อมเพย์ และชื่อบัญชี) เห็นเฉพาะคู่สนทนา
              <textarea name="info" required minLength={5} maxLength={300} rows={2} className={field} />
            </label>
            <SubmitButton className={primary}>รับจองและแจ้งยอดมัดจำ</SubmitButton>
          </form>
        )}
        {booking?.status === "awaiting_deposit" && !isSeller && (
          <form action={act("slip")} className="mt-3 grid gap-3">
            <label>แนบรูปสลิป
              <ImageInput className={field} />
            </label>
            <SubmitButton className={primary}>ส่งสลิป</SubmitButton>
          </form>
        )}
        {booking?.status === "slip_sent" && isSeller && (
          <form action={act("confirm")} className="mt-3">
            <p className="mb-2 text-muted">ตรวจยอดเงินเข้าในบัญชีจริงก่อนยืนยัน อย่าเชื่อรูปสลิปอย่างเดียว</p>
            <SubmitButton className={primary}>ได้รับเงินแล้ว ยืนยันการจอง</SubmitButton>
          </form>
        )}
        {booking?.status === "confirmed" && isSeller && (
          <form action={act("complete")} className="mt-3"><SubmitButton className={primary}>ปิดการขาย (ขายแล้ว)</SubmitButton></form>
        )}
        {booking && (isSeller || ["requested", "awaiting_deposit"].includes(booking.status)) && (
          <details className="mt-3">
            <summary className="cursor-pointer text-muted">ยกเลิกการจอง</summary>
            <p className="mt-2 text-muted">ถ้ามีการโอนเงินแล้ว ต้องตกลงคืนเงินกันเอง</p>
            <form action={act("cancel")} className="mt-2"><SubmitButton className={secondary}>ยืนยันยกเลิก</SubmitButton></form>
          </details>
        )}
      </div>

      {message && errors[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{errors[message]}</p>}

      {/* flex-col-reverse ทำให้กล่องเลื่อนไปที่ข้อความล่าสุดเอง */}
      <div className="mt-4 flex h-[55vh] flex-col-reverse overflow-y-auto border border-line p-4">
        <ol className="space-y-3">
          {messages.length === 0 && <li className="text-center text-sm text-muted">เริ่มพูดคุยได้เลย</li>}
          {messages.map((m) => {
            const mine = m.sender_id === userId;
            const url = m.image_path ? urls.get(m.image_path) : undefined;
            return (
              <li key={m.id} className={m.is_system ? "text-center" : mine ? "flex justify-end" : "flex justify-start"}>
                <div className={`inline-block max-w-[80%] px-4 py-2 text-sm ${m.is_system ? "border border-line text-muted" : mine ? "bg-ink text-ivory" : "bg-offwhite"}`}>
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

      <form action={sendMessage.bind(null, id)} className="mt-3 grid gap-2">
        <textarea name="body" maxLength={1000} rows={2} placeholder="พิมพ์ข้อความ" aria-label="ข้อความ" className={field} />
        <label className="text-xs text-muted">แนบรูป (ไม่บังคับ)
          <ImageInput className={field} required={false} />
        </label>
        <SubmitButton className={primary}>ส่ง</SubmitButton>
      </form>
    </section>
  );
}
