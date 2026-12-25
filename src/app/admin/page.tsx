import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";

export const dynamic = "force-dynamic";

const modules = [
  {
    title: "สถิติและ Analytics",
    description: "ดูยอดเข้าชมเว็บไซต์ การเปิดดูสินค้า การคลิก และรายการซื้อขายที่ยืนยันร่วมกัน",
    status: "พร้อมใช้งาน",
    href: "/admin/analytics",
    active: true,
  },
  {
    title: "จัดการประกาศสินค้า",
    description: "การตรวจสอบ ซ่อน หรือคืนสถานะประกาศ ต้องเพิ่มสิทธิ์ Admin ในฐานข้อมูลก่อน",
    status: "ยังไม่เปิดใช้",
    href: null,
    active: false,
  },
  {
    title: "จัดการสมาชิก",
    description: "การดูข้อมูลสมาชิกทั้งหมดและระงับบัญชียังไม่เปิด เพราะต้องกำหนดสิทธิ์ข้อมูลส่วนบุคคลเพิ่มเติม",
    status: "ยังไม่เปิดใช้",
    href: null,
    active: false,
  },
  {
    title: "รายงานและข้อร้องเรียน",
    description: "ยังไม่มีระบบรับเรื่องและสถานะการจัดการรายงานใน Backend",
    status: "ยังไม่เปิดใช้",
    href: null,
    active: false,
  },
  {
    title: "ตรวจสอบรายการซื้อขาย",
    description: "ขณะนี้มีเฉพาะสถิติยอดรวม การเปิดดูรายการธุรกรรมรายบุคคลสำหรับ Admin ยังไม่เปิด",
    status: "ยังไม่เปิดใช้",
    href: null,
    active: false,
  },
] as const;

function formatNumber(value: unknown) {
  return typeof value === "number" && Number.isFinite(value)
    ? value.toLocaleString("th-TH")
    : "—";
}

export default async function AdminDashboardPage() {
  const { supabase, userId, isAdmin, displayName } = await getAdminContext();

  if (!supabase || !userId) redirect("/login?message=admin_login");

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ADMIN</p>
        <h1 className="mt-4 font-display text-3xl">ไม่มีสิทธิ์เข้าถึง</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแลระบบ หากคุณเป็นเจ้าของเว็บไซต์
          ต้องกำหนด account_role เป็น admin ให้บัญชีนี้ใน Supabase ก่อน
        </p>
        <Link href="/" className="mt-6 inline-block border border-ink px-6 py-3 text-sm">
          กลับหน้าเว็บไซต์
        </Link>
      </section>
    );
  }

  const { data, error } = await supabase.rpc("get_marketplace_analytics");
  const stats = Array.isArray(data) ? data[0] : null;

  const metrics = [
    { label: "การเข้าชมเว็บไซต์", value: formatNumber(stats?.site_visits), note: "จำนวนเซสชันที่นับได้" },
    { label: "การเปิดดูสินค้า", value: formatNumber(stats?.product_views), note: "จำนวนเซสชันหน้าสินค้า" },
    { label: "การคลิกสินค้า", value: formatNumber(stats?.product_clicks), note: "จำนวนเซสชันที่คลิก" },
    { label: "ซื้อขายที่ยืนยันร่วมกัน", value: formatNumber(stats?.verified_sales), note: "ทั้งผู้ซื้อและผู้ขายยืนยันแล้ว" },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-[10px] tracking-[0.28em] text-muted">LUXE MARKET / ADMIN WORKSPACE</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">แผงควบคุมผู้ดูแล</h1>
          <p className="mt-2 text-sm text-muted">
            {displayName ? "สวัสดี " + displayName : "ยินดีต้อนรับ"} · จัดการภาพรวมเว็บไซต์จากบัญชีผู้ดูแล
          </p>
        </div>
        <Link href="/" className="border border-line px-4 py-3 text-xs transition hover:bg-white">
          กลับไปหน้าเว็บไซต์ ↗
        </Link>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl">ภาพรวมเว็บไซต์</h2>
          <p className="mt-1 text-xs text-muted">ข้อมูลสรุปจาก Supabase · อัปเดตเมื่อเปิดหน้านี้</p>
        </div>
        <Link href="/admin/analytics" className="bg-ink px-5 py-3 text-xs text-ivory transition hover:bg-charcoal">
          ดูสถิติทั้งหมด
        </Link>
      </div>

      {error ? (
        <p role="status" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">
          ยังโหลดสถิติไม่ได้ แต่การตรวจสิทธิ์ผู้ดูแลผ่านแล้ว กรุณาลองใหม่อีกครั้ง
        </p>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {metrics.map((metric) => (
            <article key={metric.label} className="border border-line bg-white p-4 sm:p-6">
              <p className="font-display text-3xl sm:text-4xl">{metric.value}</p>
              <h3 className="mt-3 text-sm">{metric.label}</h3>
              <p className="mt-1 text-[11px] leading-5 text-muted">{metric.note}</p>
            </article>
          ))}
        </div>
      )}

      <div className="mt-12">
        <div>
          <h2 className="font-display text-2xl">เครื่องมือผู้ดูแล</h2>
          <p className="mt-1 text-xs leading-6 text-muted">
            เปิดใช้งานเฉพาะส่วนที่มีระบบและสิทธิ์ Backend รองรับแล้ว เพื่อไม่ให้การจัดการข้อมูลผิดพลาด
          </p>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {modules.map((module) => (
            <article key={module.title} className="flex flex-col justify-between gap-4 border border-line bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h3 className="font-display text-xl sm:text-2xl">{module.title}</h3>
                <span className={module.active
                  ? "border border-verified/30 bg-verified/5 px-2 py-1 text-[10px] text-verified"
                  : "border border-line px-2 py-1 text-[10px] text-muted"}>
                  {module.status}
                </span>
              </div>
              <p className="text-sm leading-7 text-muted">{module.description}</p>
              {module.href ? (
                <Link href={module.href} className="self-start text-xs underline underline-offset-4">
                  เปิดเครื่องมือ ↗
                </Link>
              ) : (
                <span className="self-start text-xs text-muted">ยังไม่มีการดำเนินการในระบบ</span>
              )}
            </article>
          ))}
        </div>
      </div>

      <aside className="mt-10 border-l-2 border-gold bg-white/70 px-5 py-4">
        <h2 className="text-sm">ความปลอดภัยของ Admin</h2>
        <p className="mt-2 text-xs leading-6 text-muted">
          หน้านี้ตรวจสิทธิ์จาก user_profiles.account_role ฝั่งเซิร์ฟเวอร์ และอ่านสถิติผ่านฟังก์ชันที่ตรวจ admin ซ้ำในฐานข้อมูล
          เครื่องมือจัดการสินค้า สมาชิก และธุรกรรมจะยังไม่เปิดจนกว่าจะเพิ่มนโยบาย RLS และ Server Actions ที่จำกัดสิทธิ์อย่างเหมาะสม
        </p>
      </aside>
    </section>
  );
}
