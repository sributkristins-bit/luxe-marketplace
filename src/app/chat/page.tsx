import Link from "next/link";
import { createAuthClient } from "@/lib/auth";

const messages: Record<string, string> = {
  own_product: "นี่คือสินค้าของคุณเอง จึงเปิดแชทกับตัวเองไม่ได้",
  demo_seller: "ร้านนี้เป็นข้อมูลตัวอย่าง ยังไม่มีเจ้าของร้านจริง จึงแชทไม่ได้",
  failed: "เปิดแชทไม่สำเร็จ สินค้าอาจถูกซ่อน หรือยังไม่ได้รัน step5.sql",
};

type Row = { id: string; seller_id: string; last_message_at: string; product: { title: string; brand: string } | null; seller: { display_name: string } | null };

export default async function ChatListPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub;

  let rows: Row[] = [];
  if (supabase && userId) {
    const { data, error } = await supabase
      .from("conversations")
      .select("id, seller_id, last_message_at, product:products(title, brand), seller:sellers(display_name)")
      .order("last_message_at", { ascending: false });
    if (error) throw new Error("อ่านแชทไม่สำเร็จ ตรวจว่ารัน step5.sql แล้ว");
    rows = data as unknown as Row[];
  }

  return (
    <section className="mx-auto w-full max-w-2xl px-3 py-8 sm:px-4 sm:py-12">
      <h1 className="font-display text-3xl sm:text-4xl">แชท</h1>
      {message && messages[message] && <p role="status" className="mt-4 border border-ink px-4 py-3 text-sm">{messages[message]}</p>}
      {!userId ? (
        <p className="mt-6 text-sm"><Link href="/login" className="underline underline-offset-8">เข้าสู่ระบบ</Link> เพื่อดูข้อความของคุณ</p>
      ) : rows.length === 0 ? (
        <p className="mt-6 text-sm text-muted">ยังไม่มีข้อความ เปิดหน้าสินค้าแล้วกด “แชทกับร้าน”</p>
      ) : (
        <ul className="mt-8 divide-y divide-line border-y border-line">
          {rows.map((row) => (
            <li key={row.id}>
              <Link href={`/chat/${row.id}`} className="flex justify-between gap-4 py-5 hover:bg-offwhite">
                <span className="min-w-0">
                  <span className="block truncate font-display text-xl">
                    {row.seller_id === userId ? "ลูกค้าสนใจสินค้าของคุณ" : row.seller?.display_name}
                  </span>
                  <span className="block truncate text-sm text-muted">{row.product ? `${row.product.brand} · ${row.product.title}` : "สินค้าไม่แสดงแล้ว"}</span>
                </span>
                <time className="shrink-0 text-xs text-muted">
                  {new Date(row.last_message_at).toLocaleString("th-TH", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Bangkok" })}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
