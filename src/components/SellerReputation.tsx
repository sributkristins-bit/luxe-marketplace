import { supabase } from "@/lib/supabase";

export async function SellerReputation({ sellerId }: { sellerId: string }) {
  if (!supabase) return null;
  const { data, error } = await supabase.from("seller_reviews")
    .select("rating,comment,created_at").eq("seller_id", sellerId)
    .order("created_at", { ascending: false }).limit(20);
  if (error) return null;
  const rows = data ?? [];
  const allRatings = rows.map((row) => row.rating);
  const average = allRatings.length ? allRatings.reduce((sum, value) => sum + value, 0) / allRatings.length : 0;
  return <section className="mt-8 border-y border-line py-6">
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-black tracking-[0.2em] text-[#71851f]">COMMUNITY FEEDBACK</p><h2 className="mt-1 font-display text-2xl">รีวิวจากผู้ซื้อ</h2></div>
      <p className="text-sm font-bold">{rows.length ? `★ ${average.toFixed(1)} / 5 · ${rows.length} รีวิวล่าสุด` : "ยังไม่มีรีวิว"}</p>
    </div>
    {rows.length>0&&<div className="mt-4 grid gap-3 sm:grid-cols-2">{rows.slice(0,6).map((row,index)=><article key={`${row.created_at}-${index}`} className="bg-offwhite p-4">
      <p className="text-sm" aria-label={`คะแนน ${row.rating} จาก 5`}>{"★".repeat(row.rating)}{"☆".repeat(5-row.rating)}</p>
      {row.comment&&<p className="mt-2 break-words text-sm leading-6">{row.comment}</p>}
      <time className="mt-3 block text-[10px] text-muted">{new Date(row.created_at).toLocaleDateString("th-TH",{dateStyle:"medium",timeZone:"Asia/Bangkok"})} · ผู้ซื้อที่ยืนยันรายการแล้ว</time>
    </article>)}</div>}
    <p className="mt-3 text-[10px] text-muted">รีวิวเขียนได้เฉพาะผู้ซื้อที่มีรายการยืนยันร่วมกันแล้ว และระบบไม่เปิดเผยข้อมูลบัญชีผู้รีวิว</p>
  </section>;
}
