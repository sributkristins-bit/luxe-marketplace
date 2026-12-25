import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";

export const dynamic = "force-dynamic";

const format = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value)
    ? value.toLocaleString("th-TH")
    : "—";

export default async function AdminAnalyticsPage() {
  const { supabase, userId, isAdmin } = await getAdminContext();
  if (!supabase || !userId) redirect("/login?message=admin_login");

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl">ไม่มีสิทธิ์เข้าถึง</h1>
        <p className="mt-3 text-sm text-muted">หน้านี้สำหรับผู้ดูแลระบบเท่านั้น</p>
        <Link href="/" className="mt-5 inline-block underline">กลับหน้าแรก</Link>
      </section>
    );
  }

  const { data, error } = await supabase.rpc("get_marketplace_analytics");
  const stats = Array.isArray(data) ? data[0] : null;
  const cards = [
    ["ผู้เข้าชมสะสม (เซสชัน)", format(stats?.site_visits)],
    ["การเข้าชมหน้าสินค้า", format(stats?.product_views)],
    ["คลิกเปิดดูสินค้า", format(stats?.product_clicks)],
    ["รายการยืนยันซื้อขายร่วมกัน", format(stats?.verified_sales)],
  ] as const;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ADMIN</p>
          <h1 className="mt-3 font-display text-4xl">สถิติและ Analytics</h1>
        </div>
        <Link href="/admin" className="border border-line px-4 py-3 text-xs hover:bg-white">
          กลับแผงควบคุม
        </Link>
      </div>
      <p className="mt-4 text-sm leading-7 text-muted">
        ตัวเลขเป็นจำนวนเซสชันที่ไม่ซ้ำตามกติกาการนับของระบบ ไม่ใช่จำนวนบุคคลที่ยืนยันตัวตนแล้ว
        และอาจไม่นับผู้ใช้ที่บล็อกสคริปต์
      </p>
      {error && (
        <p role="status" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">
          อ่านสถิติไม่สำเร็จ กรุณาลองใหม่อีกครั้ง
        </p>
      )}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {cards.map(([label, value]) => (
          <div key={label} className="border border-line bg-offwhite p-4 sm:p-6">
            <p className="font-display text-3xl sm:text-4xl">{error ? "—" : value}</p>
            <p className="mt-2 text-xs leading-5 text-muted">{label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
