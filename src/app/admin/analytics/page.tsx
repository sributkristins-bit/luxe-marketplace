import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";

export default async function AdminAnalyticsPage() {
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;
  if (!supabase || !userId) redirect("/login");
  const { data: profile } = await supabase.from("user_profiles").select("account_role").eq("user_id", userId).maybeSingle();
  if (profile?.account_role !== "admin") return <section className="mx-auto max-w-xl px-4 py-24 text-center"><h1 className="font-display text-3xl">ไม่มีสิทธิ์เข้าถึง</h1><p className="mt-3 text-sm text-muted">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</p><Link href="/" className="mt-5 inline-block underline">กลับหน้าแรก</Link></section>;
  const { data, error } = await supabase.rpc("get_marketplace_analytics");
  if (error) throw new Error("อ่าน Analytics ไม่สำเร็จ ตรวจสอบ Migration และสิทธิ์ Admin");
  const stats = data?.[0];
  const cards = [
    ["ผู้เข้าชมสะสม (เซสชัน)", stats?.site_visits],
    ["การเข้าชมหน้าสินค้า", stats?.product_views],
    ["คลิกเปิดดูสินค้า", stats?.product_clicks],
    ["รายการยืนยันซื้อขายร่วมกัน", stats?.verified_sales],
  ] as const;
  return <section className="mx-auto max-w-5xl px-4 py-12">
    <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ADMIN</p>
    <h1 className="mt-3 font-display text-4xl">ภาพรวมเว็บไซต์</h1>
    <p className="mt-3 text-sm leading-7 text-muted">ตัวเลขเป็นจำนวนเซสชันที่ไม่ซ้ำตามกติกาการนับของระบบ ไม่ใช่จำนวนบุคคลที่ยืนยันตัวตนแล้ว และอาจไม่นับผู้ใช้ที่บล็อกสคริปต์</p>
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map(([label,value]) => <div key={label} className="border border-line bg-offwhite p-4 sm:p-6"><p className="font-display text-3xl sm:text-4xl">{Number(value ?? 0).toLocaleString("th-TH")}</p><p className="mt-2 text-xs leading-5 text-muted">{label}</p></div>)}
    </div>
  </section>;
}
