import Link from "next/link";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAdminContext } from "@/lib/admin";
import {
  addTransactionNote,
  updateMemberRole,
  updateProductReportStatus,
  updateProductStatus,
  updateTransactionReviewStatus,
} from "./actions";

export const dynamic = "force-dynamic";

type Tab = "overview" | "products" | "members" | "transactions" | "reports" | "activity";
const tabs: { id: Tab; label: string }[] = [
  { id: "overview", label: "ภาพรวม" },
  { id: "products", label: "สินค้า" },
  { id: "members", label: "สมาชิก" },
  { id: "transactions", label: "รายการซื้อขาย" },
  { id: "reports", label: "รายงานปัญหา" },
  { id: "activity", label: "บันทึกกิจกรรม" },
];

const messages: Record<string, string> = {
  product_saved: "อัปเดตสถานะประกาศสินค้าแล้ว",
  transaction_saved: "บันทึกสถานะตรวจสอบภายในแล้ว โดยไม่เปลี่ยนสถานะยืนยันของคู่ซื้อขาย",
  note_saved: "เพิ่มบันทึกภายในรายการแล้ว",
  report_saved: "อัปเดตสถานะรายงานแล้ว",
  saved_audit_warning: "บันทึกข้อมูลแล้ว แต่บันทึกประวัติการทำงานไม่สำเร็จ กรุณาตรวจสอบ",
  sold_cannot_publish: "สินค้าที่ทำเครื่องหมายว่าขายแล้วไม่สามารถนำกลับมาเผยแพร่จากหน้านี้ได้",
  action_failed: "ดำเนินการไม่สำเร็จหรือรายการถูกเปลี่ยนแปลงแล้ว กรุณาโหลดหน้าใหม่",
  member_role_saved: "เปลี่ยนบทบาทสมาชิกเรียบร้อยแล้ว",
  member_role_same: "สมาชิกใช้บทบาทนี้อยู่แล้ว",
  member_role_failed: "เปลี่ยนบทบาทไม่สำเร็จ กรุณาลองใหม่",
  member_self_change_blocked: "เพื่อป้องกันการล็อกตัวเองออกจากระบบ คุณไม่สามารถเปลี่ยนบทบาทบัญชีที่กำลังใช้งานได้",
  member_last_admin_blocked: "ไม่สามารถลดสิทธิ์แอดมินคนสุดท้ายของเว็บไซต์ได้",
  member_seller_setup_required: "บัญชีนี้ยังไม่มีข้อมูลหน้าร้าน จึงยังเปลี่ยนเป็นผู้ขายไม่ได้",
  note_failed: "เพิ่มบันทึกไม่สำเร็จ กรุณาตรวจสอบข้อความและลองอีกครั้ง",
};

const statusLabels: Record<string, string> = {
  pending: "รอตรวจสอบ",
  active: "เผยแพร่",
  hidden: "ซ่อนประกาศ",
  sold: "ขายแล้ว",
  available: "พร้อมขาย",
  reserved: "กำลังยืนยันซื้อขาย",
  normal: "ปกติ",
  under_review: "กำลังตรวจสอบ",
  resolved: "ตรวจสอบเสร็จแล้ว",
  open: "รายการใหม่",
  in_review: "กำลังตรวจสอบ",
  dismissed: "ยุติเรื่อง",
  verified: "คู่ซื้อขายยืนยันครบ",
  cancelled: "ยกเลิก",
  disputed: "มีข้อโต้แย้ง",
};

const reportReasons: Record<string, string> = {
  suspected_counterfeit: "สงสัยว่าเป็นสินค้าปลอม",
  misleading_information: "ข้อมูลสินค้าไม่ตรง",
  prohibited_item: "สินค้าไม่เหมาะสม/ต้องห้าม",
  wrong_category: "หมวดหมู่ไม่ถูกต้อง",
  other: "อื่น ๆ",
};

function safeSearch(value: string | undefined) {
  return (value ?? "").replace(/[,%()\\]/g, " ").trim().slice(0, 80);
}

function relation<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function dateLabel(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });
}

function Metric({ label, value, note }: { label: string; value: string | number; note: string }) {
  return (
    <article className="border border-line bg-white p-4 sm:p-6">
      <p className="font-display text-3xl sm:text-4xl">{value}</p>
      <h3 className="mt-3 text-sm">{label}</h3>
      <p className="mt-1 text-[11px] leading-5 text-muted">{note}</p>
    </article>
  );
}

function AdminTabs({ active, counts }: { active: Tab; counts: Partial<Record<Tab, number>> }) {
  return (
    <nav aria-label="เมนูแอดมิน" className="mt-5 flex snap-x snap-mandatory gap-2 overflow-x-auto overscroll-x-contain border-y border-line bg-white/70 py-2 [scrollbar-width:thin] sm:mt-7">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={`/admin?tab=${tab.id}`}
          aria-current={active === tab.id ? "page" : undefined}
          className={active === tab.id
            ? "flex min-h-11 shrink-0 snap-start items-center gap-2 bg-ink px-4 py-3 text-xs text-ivory"
            : "flex min-h-11 shrink-0 snap-start items-center gap-2 px-4 py-3 text-xs text-muted transition hover:bg-offwhite hover:text-ink"}
        >
          {tab.label}
          {typeof counts[tab.id] === "number" && counts[tab.id]! > 0 && (
            <span className={active === tab.id ? "min-w-5 rounded-full bg-white/15 px-1.5 py-0.5 text-center text-[10px]" : "min-w-5 rounded-full bg-offwhite px-1.5 py-0.5 text-center text-[10px] text-ink"}>
              {counts[tab.id]! > 99 ? "99+" : counts[tab.id]}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; status?: string; message?: string; q?: string }>;
}) {
  const params = await searchParams;
  const search = safeSearch(params.q);
  const requestedTab = params.tab ?? "overview";
  const tab: Tab = tabs.some((item) => item.id === requestedTab) ? requestedTab as Tab : "overview";
  const { supabase, userId, isAdmin, displayName } = await getAdminContext();

  if (!supabase || !userId) redirect("/login?message=admin_login");
  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-xs tracking-[0.25em] text-muted">LUXE MARKET / ADMIN</p>
        <h1 className="mt-4 font-display text-3xl">ไม่มีสิทธิ์เข้าถึง</h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          บัญชีนี้ยังไม่ได้รับสิทธิ์ผู้ดูแลระบบ ติดต่อเจ้าของเว็บไซต์เพื่อกำหนดสิทธิ์ให้บัญชีนี้
        </p>
        <Link href="/" className="mt-6 inline-block border border-ink px-6 py-3 text-sm">กลับหน้าเว็บไซต์</Link>
      </section>
    );
  }

  const [analyticsResult, pendingResult, reportResult, reviewResult, memberResult, productResult] = await Promise.all([
    supabase.rpc("get_marketplace_analytics"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("product_reports").select("id", { count: "exact", head: true }).in("status", ["open", "in_review"]),
    supabase.from("verified_transactions").select("id", { count: "exact", head: true }).eq("admin_review_status", "under_review"),
    supabase.from("user_profiles").select("user_id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }),
  ]);

  const analytics = Array.isArray(analyticsResult.data) ? analyticsResult.data[0] : null;
  const pendingCount = pendingResult.count ?? 0;
  const reportCount = reportResult.count ?? 0;
  const reviewCount = reviewResult.count ?? 0;
  const memberCount = memberResult.count ?? 0;
  const productCount = productResult.count ?? 0;
  let content: ReactNode = null;

  if (tab === "overview") {
    content = (
      <div className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl">ภาพรวมเว็บไซต์</h2>
            <p className="mt-1 text-xs text-muted">ข้อมูลจริงจาก Supabase · อัปเดตเมื่อเปิดหน้านี้</p>
          </div>
          <Link href="/admin/analytics" className="text-xs underline underline-offset-4">ดู Analytics เพิ่มเติม ↗</Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
          <Metric label="เข้าชมเว็บไซต์" value={analyticsResult.error ? "—" : Number(analytics?.site_visits ?? 0).toLocaleString("th-TH")} note="จำนวนเซสชันที่บันทึกได้" />
          <Metric label="เปิดดูสินค้า" value={analyticsResult.error ? "—" : Number(analytics?.product_views ?? 0).toLocaleString("th-TH")} note="จำนวนเซสชันหน้าสินค้า" />
          <Metric label="สมาชิกทั้งหมด" value={memberCount.toLocaleString("th-TH")} note="บัญชีที่มีโปรไฟล์ในระบบ" />
          <Metric label="ประกาศสินค้าทั้งหมด" value={productCount.toLocaleString("th-TH")} note="รวมทุกสถานะประกาศ" />
          <Metric label="ประกาศรอตรวจ" value={pendingCount.toLocaleString("th-TH")} note="รายการที่ยังไม่เผยแพร่" />
          <Metric label="รายงานที่ต้องจัดการ" value={reportCount.toLocaleString("th-TH")} note="รายการใหม่และกำลังตรวจสอบ" />
        </div>
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          <Link href="/admin?tab=products&status=pending" className="flex items-center justify-between border border-line bg-white p-5 transition hover:bg-offwhite">
            <span><b className="block text-sm">ตรวจประกาศสินค้า</b><span className="mt-1 block text-xs text-muted">อนุมัติให้เผยแพร่หรือซ่อนประกาศ</span></span>
            <span className="font-display text-3xl">{pendingCount}</span>
          </Link>
          <Link href="/admin?tab=reports" className="flex items-center justify-between border border-line bg-white p-5 transition hover:bg-offwhite">
            <span><b className="block text-sm">จัดการรายงานปัญหา</b><span className="mt-1 block text-xs text-muted">ตรวจสอบเรื่องที่ผู้ใช้แจ้งเข้ามา</span></span>
            <span className="font-display text-3xl">{reportCount}</span>
          </Link>
          <Link href="/admin?tab=transactions" className="flex items-center justify-between border border-line bg-white p-5 transition hover:bg-offwhite">
            <span><b className="block text-sm">ติดตามรายการซื้อขาย</b><span className="mt-1 block text-xs text-muted">เพิ่มบันทึกและสถานะตรวจสอบภายใน</span></span>
            <span className="font-display text-3xl">{reviewCount}</span>
          </Link>
          <Link href="/admin?tab=members" className="flex items-center justify-between border border-line bg-white p-5 transition hover:bg-offwhite">
            <span><b className="block text-sm">ดูแลสมาชิก</b><span className="mt-1 block text-xs text-muted">ดูรายชื่อและประเภทบัญชี</span></span>
            <span className="text-xs underline">เปิดรายการ ↗</span>
          </Link>
        </div>
      </div>
    );
  }

  if (tab === "products") {
    const statusFilter = ["pending", "active", "hidden", "sold"].includes(params.status ?? "")
      ? params.status as string
      : null;
    let query = supabase
      .from("products")
      .select("id,title,brand,category_slug,condition,price_thb,status,availability,listed_at,image_url,image_path,seller:sellers(display_name,province,is_verified,bio,store_slug),category:categories(name_th)")
      .order("listed_at", { ascending: false })
      .limit(100);
    if (statusFilter) query = query.eq("status", statusFilter);
    if (search) query = query.or(`title.ilike.%${search}%,brand.ilike.%${search}%,id.ilike.%${search}%`);
    const { data, error } = await query;
    const rows = (data ?? []) as unknown as {
      id: string; title: string; brand: string; category_slug: string; condition: string;
      price_thb: number; status: string; availability: string; listed_at: string;
      image_url: string | null; image_path: string | null;
      seller: { display_name: string; province: string; is_verified: boolean; bio: string; store_slug: string | null } | { display_name: string; province: string; is_verified: boolean; bio: string; store_slug: string | null }[] | null;
      category: { name_th: string } | { name_th: string }[] | null;
    }[];
    const conditionLabels: Record<string, string> = {
      new: "ของใหม่",
      excellent: "สภาพดีเยี่ยม",
      very_good: "สภาพดีมาก",
      good: "สภาพดี",
    };

    content = (
      <div className="mt-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h2 className="font-display text-2xl">จัดการประกาศสินค้า</h2><p className="mt-1 text-xs text-muted">แสดงสูงสุด 100 รายการล่าสุด</p></div>
          <div className="flex flex-wrap gap-2 text-xs">
            {(["pending", "active", "hidden", "sold"] as const).map((s) => (
              <Link key={s} href={`/admin?tab=products&status=${s}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={statusFilter === s ? "bg-ink px-3 py-2 text-ivory" : "border border-line px-3 py-2"}>{statusLabels[s]}</Link>
            ))}
            <Link href="/admin?tab=products" className="px-3 py-2 underline">ทั้งหมด</Link>
          </div>
        </div>
        <form method="get" action="/admin" className="mt-5 flex flex-col gap-2 border border-line bg-white p-3 sm:flex-row">
          <input type="hidden" name="tab" value="products" />
          {statusFilter && <input type="hidden" name="status" value={statusFilter} />}
          <input name="q" defaultValue={search} placeholder="ค้นหาชื่อสินค้า แบรนด์ หรือรหัสประกาศ" className="min-h-11 min-w-0 flex-1 bg-ivory px-3 text-sm outline-none" />
          <button className="min-h-11 bg-ink px-5 text-xs text-ivory">ค้นหา</button>
          {search && <Link href={statusFilter ? `/admin?tab=products&status=${statusFilter}` : "/admin?tab=products"} className="self-center px-2 text-xs underline">ล้างคำค้น</Link>}
        </form>
        {error && <p role="alert" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">โหลดประกาศสินค้าไม่สำเร็จ</p>}
        <div className="mt-5 space-y-3">
          {rows.map((row) => {
            const seller = relation(row.seller);
            const category = relation(row.category);
            const imageUrl = row.image_url ?? (row.image_path
              ? supabase.storage.from("product-images").getPublicUrl(row.image_path).data.publicUrl
              : null);
            return (
              <article key={row.id} className="border border-line bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex h-32 w-full shrink-0 items-center justify-center bg-offwhite sm:w-32">
                    {imageUrl
                      ? <img src={imageUrl} alt={row.title} loading="lazy" className="h-full w-full object-contain p-2" />
                      : <span className="text-xs text-muted">ไม่มีรูปสินค้า</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-display text-xl">{row.brand} · {row.title}</p>
                        <p className="mt-1 text-xs text-muted">ผู้ขาย: {seller?.display_name ?? "ไม่ระบุ"} {seller?.is_verified ? "· ร้านค้ายืนยันแล้ว" : "· ยังไม่ยืนยันร้านค้า"} · {dateLabel(row.listed_at)}</p>
                      </div>
                      <span className="border border-line px-3 py-1 text-xs">{statusLabels[row.status] ?? row.status}</span>
                    </div>
                    <p className="mt-3 text-sm">{Number(row.price_thb).toLocaleString("th-TH")} บาท</p>
                    <p className="mt-1 text-xs leading-6 text-muted">
                      หมวดหมู่: {category?.name_th ?? row.category_slug} · สภาพ: {conditionLabels[row.condition] ?? row.condition}
                    </p>
                    <p className="mt-1 text-xs text-muted">สถานะการขาย: {statusLabels[row.availability] ?? row.availability} · รหัสประกาศ: <span className="font-mono">{row.id}</span></p>
                    {seller?.province && <p className="mt-1 text-xs text-muted">จังหวัดผู้ขาย: {seller.province}</p>}
                    {seller?.bio && <p className="mt-2 border-l-2 border-line pl-3 text-xs leading-6 text-muted">ข้อมูลร้านค้า: {seller.bio}</p>}
                  </div>
                </div>
                <details className="mt-4 border-t border-line pt-3">
                  <summary className="cursor-pointer text-xs underline underline-offset-4">เปิดรายละเอียดสำหรับตรวจสอบ</summary>
                  <div className="mt-3 grid gap-4 bg-offwhite p-4 sm:grid-cols-[180px_1fr]">
                    <div className="flex min-h-36 items-center justify-center bg-white p-2">
                      {imageUrl ? <a href={imageUrl} target="_blank" rel="noreferrer" aria-label="เปิดภาพสินค้าขนาดเต็ม"><img src={imageUrl} alt={row.title} className="max-h-56 w-full object-contain" /></a> : <span className="text-xs text-muted">ไม่มีภาพสินค้า</span>}
                    </div>
                    <div className="space-y-2 text-xs leading-6">
                      <p><b>รหัสประกาศ:</b> <span className="break-all font-mono">{row.id}</span></p>
                      <p><b>ชื่อสินค้า:</b> {row.brand} · {row.title}</p>
                      <p><b>หมวดหมู่:</b> {category?.name_th ?? row.category_slug} · <b>ราคา:</b> {Number(row.price_thb).toLocaleString("th-TH")} บาท</p>
                      <p><b>สภาพ:</b> {conditionLabels[row.condition] ?? row.condition} · <b>วันที่ลงขาย:</b> {dateLabel(row.listed_at)}</p>
                      <p><b>ผู้ขาย:</b> {seller?.display_name ?? "ไม่ระบุ"} · <b>สถานะร้านค้า:</b> {seller?.is_verified ? "ยืนยันแล้ว" : "ยังไม่ยืนยัน"}</p>
                      {seller?.province && <p><b>จังหวัด:</b> {seller.province}</p>}
                      {seller?.store_slug && <p><b>หน้าร้าน:</b> {seller.store_slug}</p>}
                      {seller?.bio && <p><b>ข้อมูลร้านค้า:</b> {seller.bio}</p>}
                      {imageUrl && <a href={imageUrl} target="_blank" rel="noreferrer" className="inline-block underline underline-offset-4">เปิดภาพต้นฉบับ ↗</a>}
                    </div>
                  </div>
                </details>
                {row.status !== "sold" && (
                  <form action={updateProductStatus} className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                    <input type="hidden" name="id" value={row.id} />
                    <label className="text-xs text-muted" htmlFor={`product-status-${row.id}`}>เปลี่ยนสถานะประกาศ</label>
                    <select id={`product-status-${row.id}`} name="status" defaultValue={row.status} className="min-h-10 border border-line bg-ivory px-3 text-sm">
                      <option value="pending">รอตรวจสอบ</option>
                      <option value="active">เผยแพร่</option>
                      <option value="hidden">ซ่อนประกาศ</option>
                    </select>
                    <button className="min-h-10 bg-ink px-4 py-2 text-xs text-ivory">บันทึก</button>
                    {row.status === "active" && (
                      <Link href={`/products/${encodeURIComponent(row.id)}`} className="text-xs underline underline-offset-4">ดูหน้าสินค้าสาธารณะ</Link>
                    )}
                  </form>
                )}
              </article>
            );
          })}
          {!error && rows.length === 0 && <p className="border-y border-line py-12 text-center text-sm text-muted">ไม่พบประกาศในสถานะนี้</p>}
        </div>
      </div>
    );
  }

  if (tab === "members") {
    const roleFilter = ["buyer", "seller", "admin"].includes(params.status ?? "") ? params.status as string : null;
    let memberQuery = supabase
      .from("user_profiles")
      .select("user_id,account_role,display_name,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (roleFilter) memberQuery = memberQuery.eq("account_role", roleFilter);
    if (search) memberQuery = memberQuery.ilike("display_name", `%${search}%`);
    const { data, error } = await memberQuery;
    const rows = data ?? [];
    content = (
      <div className="mt-8">
        <h2 className="font-display text-2xl">สมาชิก</h2>
        <p className="mt-1 text-xs leading-6 text-muted">ค้นหาและกรองสมาชิกตามประเภทบัญชี ระบบจะไม่เปิดเผยอีเมลและเบอร์โทรของสมาชิก</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {([{v:"",l:"ทั้งหมด"},{v:"buyer",l:"ผู้ซื้อ"},{v:"seller",l:"ผู้ขาย"},{v:"admin",l:"ผู้ดูแล"}]).map((item) => <Link key={item.v || "all"} href={`/admin?tab=members${item.v ? `&status=${item.v}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={roleFilter === (item.v || null) ? "bg-ink px-3 py-2 text-ivory" : "border border-line px-3 py-2"}>{item.l}</Link>)}
        </div>
        <form method="get" action="/admin" className="mt-3 flex flex-col gap-2 border border-line bg-white p-3 sm:flex-row">
          <input type="hidden" name="tab" value="members" />
          {roleFilter && <input type="hidden" name="status" value={roleFilter} />}
          <input name="q" defaultValue={search} placeholder="ค้นหาจากชื่อสมาชิก" className="min-h-11 min-w-0 flex-1 bg-ivory px-3 text-sm outline-none" />
          <button className="min-h-11 bg-ink px-5 text-xs text-ivory">ค้นหา</button>
          {search && <Link href={roleFilter ? `/admin?tab=members&status=${roleFilter}` : "/admin?tab=members"} className="self-center px-2 text-xs underline">ล้างคำค้น</Link>}
        </form>
        {error && <p role="alert" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">โหลดข้อมูลสมาชิกไม่สำเร็จ</p>}
        <div className="mt-5 max-w-full overflow-x-auto overscroll-x-contain border border-line bg-white [scrollbar-width:thin]">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-offwhite text-xs text-muted"><tr><th className="p-3 font-normal">สมาชิก</th><th className="p-3 font-normal">ประเภทบัญชีปัจจุบัน</th><th className="p-3 font-normal">สมัครเมื่อ</th><th className="p-3 font-normal">รหัสย่อ</th><th className="p-3 font-normal">จัดการบทบาท</th></tr></thead>
            <tbody>{rows.map((row) => <tr key={row.user_id} className="border-t border-line align-top"><td className="p-3">{row.display_name ?? "สมาชิก LUXE MARKET"}</td><td className="p-3">{row.account_role === "admin" ? "ผู้ดูแล" : row.account_role === "seller" ? "ผู้ขาย" : "ผู้ซื้อ"}</td><td className="p-3 text-xs">{dateLabel(row.created_at)}</td><td className="p-3 font-mono text-xs text-muted">{row.user_id.slice(0, 8)}…</td><td className="p-3">
              {row.user_id === userId ? <span className="text-xs text-muted">บัญชีที่กำลังใช้งาน</span> : (
                <form action={updateMemberRole} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="userId" value={row.user_id} />
                  <select name="role" defaultValue={row.account_role} className="min-h-10 border border-line bg-ivory px-2 text-xs">
                    <option value="buyer">ผู้ซื้อ</option><option value="seller">ผู้ขาย</option><option value="admin">ผู้ดูแล</option>
                  </select>
                  <button className="min-h-10 border border-ink px-3 py-2 text-xs">บันทึก</button>
                </form>
              )}
            </td></tr>)}</tbody>
          </table>
          {!error && rows.length === 0 && <p className="p-10 text-center text-sm text-muted">ยังไม่มีสมาชิกที่สร้างโปรไฟล์แล้ว</p>}
        </div>
      </div>
    );
  }

  if (tab === "transactions") {
    const reviewFilter = ["normal", "under_review", "resolved"].includes(params.status ?? "") ? params.status as string : null;
    let transactionQuery = supabase
      .from("verified_transactions")
      .select("id,reference_id,product_id,buyer_id,seller_id,status,admin_review_status,admin_reviewed_at,created_at,expires_at,product:products(title,brand)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (reviewFilter) transactionQuery = transactionQuery.eq("admin_review_status", reviewFilter);
    if (search) transactionQuery = transactionQuery.or(`reference_id.ilike.%${search}%,product_id.ilike.%${search}%`);
    const { data, error } = await transactionQuery;
    const rows = (data ?? []) as unknown as {
      id: string; reference_id: string; product_id: string; buyer_id: string; seller_id: string; status: string;
      admin_review_status: string; admin_reviewed_at: string | null; created_at: string; expires_at: string;
      product: { title: string; brand: string } | { title: string; brand: string }[] | null;
    }[];
    const ids = rows.map((row) => row.id);
    const notesResult = ids.length
      ? await supabase.from("admin_transaction_notes").select("id,transaction_id,note,created_at").in("transaction_id", ids).order("created_at", { ascending: false })
      : { data: [], error: null };
    const noteMap = new Map<string, { id: string; note: string; created_at: string }[]>();
    for (const note of notesResult.data ?? []) {
      const list = noteMap.get(note.transaction_id) ?? [];
      list.push(note);
      noteMap.set(note.transaction_id, list);
    }
    content = (
      <div className="mt-8">
        <h2 className="font-display text-2xl">รายการซื้อขาย</h2>
        <p className="mt-1 text-xs leading-6 text-muted">สถานะตรวจสอบภายในแยกจากสถานะยืนยันระหว่างผู้ซื้อและผู้ขาย แอดมินไม่สามารถทำเครื่องหมายว่าชำระเงินแล้วแทนคู่ซื้อขาย</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {([{v:"",l:"ทั้งหมด"},{v:"normal",l:"ปกติ"},{v:"under_review",l:"กำลังตรวจสอบ"},{v:"resolved",l:"ตรวจสอบเสร็จแล้ว"}]).map((item) => <Link key={item.v || "all"} href={`/admin?tab=transactions${item.v ? `&status=${item.v}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={reviewFilter === (item.v || null) ? "bg-ink px-3 py-2 text-ivory" : "border border-line px-3 py-2"}>{item.l}</Link>)}
        </div>
        <form method="get" action="/admin" className="mt-3 flex flex-col gap-2 border border-line bg-white p-3 sm:flex-row">
          <input type="hidden" name="tab" value="transactions" />
          {reviewFilter && <input type="hidden" name="status" value={reviewFilter} />}
          <input name="q" defaultValue={search} placeholder="ค้นหาเลขอ้างอิงหรือรหัสสินค้า" className="min-h-11 min-w-0 flex-1 bg-ivory px-3 text-sm outline-none" />
          <button className="min-h-11 bg-ink px-5 text-xs text-ivory">ค้นหา</button>
          {search && <Link href={reviewFilter ? `/admin?tab=transactions&status=${reviewFilter}` : "/admin?tab=transactions"} className="self-center px-2 text-xs underline">ล้างคำค้น</Link>}
        </form>
        {error && <p role="alert" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">โหลดรายการซื้อขายไม่สำเร็จ</p>}
        <div className="mt-5 space-y-4">
          {rows.map((row) => {
            const product = relation(row.product);
            const notes = noteMap.get(row.id) ?? [];
            return (
              <article key={row.id} className="border border-line bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl">{product ? product.brand + " · " + product.title : row.product_id}</p>
                    <p className="mt-1 text-xs text-muted">{row.reference_id} · {dateLabel(row.created_at)}</p>
                  </div>
                  <div className="text-right text-xs">
                    <p>{statusLabels[row.status] ?? row.status}</p>
                    <p className="mt-1 text-muted">ตรวจสอบภายใน: {statusLabels[row.admin_review_status] ?? row.admin_review_status}</p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs text-muted">
                  <p>Buyer ID: {row.buyer_id.slice(0, 8)}…</p>
                  <p>Seller ID: {row.seller_id.slice(0, 8)}…</p>
                  <p>หมดอายุ: {dateLabel(row.expires_at)}</p>
                  <p>ตรวจสอบล่าสุด: {dateLabel(row.admin_reviewed_at)}</p>
                </div>
                <form action={updateTransactionReviewStatus} className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <input type="hidden" name="id" value={row.id} />
                  <label htmlFor={`review-${row.id}`} className="text-xs text-muted">สถานะตรวจสอบ</label>
                  <select id={`review-${row.id}`} name="reviewStatus" defaultValue={row.admin_review_status} className="min-h-10 border border-line bg-ivory px-3 text-sm">
                    <option value="normal">ปกติ</option><option value="under_review">กำลังตรวจสอบ</option><option value="resolved">ตรวจสอบเสร็จแล้ว</option>
                  </select>
                  <button className="min-h-10 bg-ink px-4 py-2 text-xs text-ivory">บันทึก</button>
                </form>
                <div className="mt-4 border-t border-line pt-3">
                  <h3 className="text-xs">บันทึกภายใน ({notes.length})</h3>
                  {notes.slice(0, 3).map((note) => <p key={note.id} className="mt-2 bg-offwhite p-3 text-xs leading-6">{note.note}<span className="mt-1 block text-[10px] text-muted">{dateLabel(note.created_at)}</span></p>)}
                  <form action={addTransactionNote} className="mt-3 grid gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <textarea name="note" required maxLength={1000} rows={2} placeholder="บันทึกการติดต่อหรือรายละเอียดที่ต้องติดตาม (เห็นเฉพาะแอดมิน)" className="w-full border border-line bg-ivory p-3 text-sm" />
                    <button className="justify-self-start border border-line px-4 py-2 text-xs">เพิ่มบันทึก</button>
                  </form>
                </div>
              </article>
            );
          })}
          {!error && rows.length === 0 && <p className="border-y border-line py-12 text-center text-sm text-muted">ยังไม่มีรายการซื้อขายในระบบ</p>}
        </div>
      </div>
    );
  }

  if (tab === "reports") {
    const reportFilter = ["open", "in_review", "resolved", "dismissed"].includes(params.status ?? "") ? params.status as string : null;
    let reportQuery = supabase
      .from("product_reports")
      .select("id,product_id,reporter_user_id,reason,details,status,created_at,reviewed_at,product:products(title,brand)")
      .order("created_at", { ascending: false })
      .limit(100);
    if (reportFilter) reportQuery = reportQuery.eq("status", reportFilter);
    if (search) reportQuery = reportQuery.or(`details.ilike.%${search}%,reason.ilike.%${search}%,product_id.ilike.%${search}%`);
    const { data, error } = await reportQuery;
    const rows = (data ?? []) as unknown as {
      id: string; product_id: string; reporter_user_id: string; reason: string; details: string;
      status: string; created_at: string; reviewed_at: string | null;
      product: { title: string; brand: string } | { title: string; brand: string }[] | null;
    }[];
    content = (
      <div className="mt-8">
        <h2 className="font-display text-2xl">รายงานปัญหาจากสมาชิก</h2>
        <p className="mt-1 text-xs text-muted">ติดตาม ตรวจสอบ และปิดเรื่องได้จากหน้านี้</p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          {([{v:"",l:"ทั้งหมด"},{v:"open",l:"รายการใหม่"},{v:"in_review",l:"กำลังตรวจสอบ"},{v:"resolved",l:"ดำเนินการแล้ว"},{v:"dismissed",l:"ยุติเรื่อง"}]).map((item) => <Link key={item.v || "all"} href={`/admin?tab=reports${item.v ? `&status=${item.v}` : ""}${search ? `&q=${encodeURIComponent(search)}` : ""}`} className={reportFilter === (item.v || null) ? "bg-ink px-3 py-2 text-ivory" : "border border-line px-3 py-2"}>{item.l}</Link>)}
        </div>
        <form method="get" action="/admin" className="mt-3 flex flex-col gap-2 border border-line bg-white p-3 sm:flex-row">
          <input type="hidden" name="tab" value="reports" />
          {reportFilter && <input type="hidden" name="status" value={reportFilter} />}
          <input name="q" defaultValue={search} placeholder="ค้นหารายละเอียด เหตุผล หรือรหัสสินค้า" className="min-h-11 min-w-0 flex-1 bg-ivory px-3 text-sm outline-none" />
          <button className="min-h-11 bg-ink px-5 text-xs text-ivory">ค้นหา</button>
          {search && <Link href={reportFilter ? `/admin?tab=reports&status=${reportFilter}` : "/admin?tab=reports"} className="self-center px-2 text-xs underline">ล้างคำค้น</Link>}
        </form>
        {error && <p role="alert" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">โหลดรายงานไม่สำเร็จ</p>}
        <div className="mt-5 space-y-3">
          {rows.map((row) => {
            const product = relation(row.product);
            return (
              <article key={row.id} className="border border-line bg-white p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl">{product ? product.brand + " · " + product.title : row.product_id}</p>
                    <p className="mt-1 text-xs text-muted">{reportReasons[row.reason] ?? row.reason} · {dateLabel(row.created_at)}</p>
                  </div>
                  <span className="border border-line px-3 py-1 text-xs">{statusLabels[row.status] ?? row.status}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap bg-offwhite p-3 text-sm leading-7">{row.details || "ผู้ใช้ไม่ได้เพิ่มรายละเอียด"}</p>
                <p className="mt-2 text-[11px] text-muted">ผู้รายงาน: {row.reporter_user_id.slice(0, 8)}… · สินค้า: {row.product_id}</p>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                  <Link href={`/products/${encodeURIComponent(row.product_id)}`} className="text-xs underline underline-offset-4">เปิดประกาศสินค้า</Link>
                  <form action={updateProductReportStatus} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={row.id} />
                    <select name="status" defaultValue={row.status} className="min-h-10 border border-line bg-ivory px-3 text-xs">
                      <option value="open">รายการใหม่</option><option value="in_review">กำลังตรวจสอบ</option><option value="resolved">ดำเนินการแล้ว</option><option value="dismissed">ยุติเรื่อง</option>
                    </select>
                    <button className="min-h-10 bg-ink px-4 py-2 text-xs text-ivory">บันทึก</button>
                  </form>
                </div>
              </article>
            );
          })}
          {!error && rows.length === 0 && <p className="border-y border-line py-12 text-center text-sm text-muted">ยังไม่มีรายงานปัญหา</p>}
        </div>
      </div>
    );
  }

  if (tab === "activity") {
    let activityQuery = supabase
      .from("admin_audit_logs")
      .select("id,actor_user_id,action,target_type,target_id,summary,created_at")
      .order("created_at", { ascending: false })
      .limit(100);
    if (search) {
      activityQuery = activityQuery.or(`summary.ilike.%${search}%,action.ilike.%${search}%,target_type.ilike.%${search}%,target_id.ilike.%${search}%`);
    }
    const { data, error } = await activityQuery;
    const rows = data ?? [];
    content = (
      <div className="mt-8">
        <h2 className="font-display text-2xl">ประวัติการทำงานของแอดมิน</h2>
        <p className="mt-1 text-xs leading-6 text-muted">เก็บเฉพาะการดำเนินการผ่านเครื่องมือ Admin ในเว็บไซต์ · แสดง 100 รายการล่าสุด</p>
        <form method="get" action="/admin" className="mt-4 flex flex-col gap-2 border border-line bg-white p-3 sm:flex-row">
          <input type="hidden" name="tab" value="activity" />
          <input name="q" defaultValue={search} placeholder="ค้นหาการทำงาน ชื่อการกระทำ หรือรหัสรายการ" className="min-h-11 min-w-0 flex-1 bg-ivory px-3 text-sm outline-none" />
          <button className="min-h-11 bg-ink px-5 text-xs text-ivory">ค้นหา</button>
          {search && <Link href="/admin?tab=activity" className="self-center px-2 text-xs underline">ล้างคำค้น</Link>}
        </form>
        {error && <p role="alert" className="mt-5 border border-alert/30 bg-white p-4 text-sm text-alert">โหลดประวัติไม่สำเร็จ</p>}
        <div className="mt-5 divide-y divide-line border-y border-line bg-white">
          {rows.map((row) => <article key={row.id} className="py-4"><p className="text-sm">{row.summary}</p><p className="mt-1 text-[11px] text-muted">{row.action} · {row.target_type} · {row.target_id} · {dateLabel(row.created_at)}</p></article>)}
          {!error && rows.length === 0 && <p className="py-12 text-center text-sm text-muted">ยังไม่มีประวัติการทำงาน</p>}
        </div>
      </div>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="text-[10px] tracking-[0.28em] text-muted">LUXE MARKET / ADMIN WORKSPACE</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">ศูนย์จัดการ LUXE MARKET</h1>
          <p className="mt-2 text-sm text-muted">{displayName ? "สวัสดี " + displayName : "ยินดีต้อนรับ"} · รวมงานสำคัญไว้ในที่เดียว เลือกเมนูเพื่อจัดการได้ทันที</p>
        </div>
        <Link href="/" className="border border-line px-4 py-3 text-xs transition hover:bg-white">กลับไปหน้าเว็บไซต์ ↗</Link>
      </div>
      <AdminTabs active={tab} counts={{ products: pendingCount, transactions: reviewCount, reports: reportCount }} />
      {params.message && messages[params.message] && (
        <p role="status" className="mt-5 border border-line bg-white p-4 text-sm">{messages[params.message]}</p>
      )}
      {content}
    </section>
  );
}
