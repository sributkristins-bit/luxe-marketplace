import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { formatThb } from "@/lib/format";

type Metric = {
  product_id: string;
  title: string;
  brand: string;
  price_thb: number;
  status: string;
  availability: string;
  views: number;
  clicks: number;
  saves: number;
};

export default async function SellerDashboardPage() {
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;
  if (!supabase || !userId) redirect("/login");

  const { data: profile } = await supabase
    .from("user_profiles")
    .select("account_role")
    .eq("user_id", userId)
    .maybeSingle();
  if (profile?.account_role !== "seller") redirect("/register/seller?message=seller_required");

  const { data: seller } = await supabase.from("sellers").select("store_slug").eq("id", userId).maybeSingle();
  const storeHref = seller?.store_slug ? `/store/${seller.store_slug}` : "/sell/store";
  const storeLabel = seller?.store_slug ? "ดูหน้าร้าน" : "ตั้งค่าหน้าร้าน";

  const [metricsResult, reviewsResult, salesResult] = await Promise.all([
    supabase.rpc("get_seller_dashboard_metrics"),
    supabase.from("seller_reviews").select("rating").eq("seller_id", userId),
    supabase.rpc("get_seller_verified_sales", { p_seller_id: userId }),
  ]);

  if (metricsResult.error) throw new Error("เปิดข้อมูลสถิติผู้ขายไม่สำเร็จ");
  if (reviewsResult.error || salesResult.error) throw new Error("อ่านคะแนนและประวัติร้านค้าไม่สำเร็จ");

  const rows = (metricsResult.data ?? []) as Metric[];
  const ratings = (reviewsResult.data ?? []).map((review) => Number(review.rating));
  const reviewCount = ratings.length;
  const averageRating = reviewCount
    ? ratings.reduce((sum, rating) => sum + rating, 0) / reviewCount
    : null;
  const verifiedSales = Number(salesResult.data ?? 0);

  const totals = rows.reduce(
    (sum, row) => ({
      views: sum.views + Number(row.views),
      clicks: sum.clicks + Number(row.clicks),
      saves: sum.saves + Number(row.saves),
    }),
    { views: 0, clicks: 0, saves: 0 },
  );
  const active = rows.filter((row) => row.status === "active").length;
  const pending = rows.filter((row) => row.status === "pending").length;
  const clickRate = totals.views ? Math.round((totals.clicks / totals.views) * 100) : 0;

  const stats: Array<[string, string | number]> = [
    ["สินค้าทั้งหมด", rows.length],
    ["เผยแพร่แล้ว", active],
    ["รอตรวจสอบ", pending],
    ["ยอดขายยืนยันแล้ว", verifiedSales.toLocaleString("th-TH")],
    ["ยอดเข้าชม", totals.views.toLocaleString("th-TH")],
    ["Product clicks", totals.clicks.toLocaleString("th-TH")],
    ["Wishlist", totals.saves.toLocaleString("th-TH")],
    ["คะแนนร้าน", averageRating === null ? "—" : `${averageRating.toFixed(1)} / 5`],
    ["รีวิวที่ได้รับ", reviewCount.toLocaleString("th-TH")],
    ["อัตราคลิก", `${clickRate}%`],
  ];

  return (
    <section className="mx-auto w-full max-w-5xl px-3 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">SELLER TOOLS / PERFORMANCE</p>
          <h1 className="mt-2 font-display text-4xl sm:text-5xl">Your Dashboard</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/sell" className="text-xs underline underline-offset-4">จัดการสินค้า</Link>
          <Link href={storeHref} className="text-xs underline underline-offset-4">{storeLabel}</Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {stats.map(([label, value], index) => (
          <div key={label} className={`border border-line p-4 ${index === 7 ? "bg-[#d6ff3f]" : "bg-white"}`}>
            <p className="text-xs text-muted">{label}</p>
            <p className="mt-2 break-words font-display text-2xl sm:text-3xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y border-line py-4">
        <div>
          <h2 className="font-display text-2xl">ผลตอบรับรายสินค้า</h2>
          <p className="mt-1 text-xs text-muted">ยอดเข้าชม การคลิก และ Wishlist ของสินค้าแต่ละชิ้น</p>
        </div>
        <Link href="/sell" className="inline-flex min-h-11 items-center border border-black px-4 py-2 text-xs font-bold">จัดการรายการสินค้า ↗</Link>
      </div>

      <div className="divide-y divide-line">
        {rows.map((row) => (
          <article key={row.product_id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <p className="break-words text-sm font-bold">{row.brand} · {row.title}</p>
              <p className="mt-1 text-xs text-muted">
                {formatThb(row.price_thb)} · {row.status === "active" ? "เผยแพร่แล้ว" : row.status === "pending" ? "รอตรวจสอบ" : row.status}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-right text-xs">
              <span>{Number(row.views).toLocaleString("th-TH")} views</span>
              <span>{Number(row.clicks).toLocaleString("th-TH")} clicks</span>
              <span>{Number(row.saves).toLocaleString("th-TH")} saves</span>
              <Link href={`/sell/${row.product_id}`} className="underline underline-offset-4">แก้ไข</Link>
            </div>
          </article>
        ))}
        {rows.length === 0 && <p className="py-12 text-center text-sm text-muted">ยังไม่มีสินค้า เริ่มลงขายชิ้นแรกได้เลย</p>}
      </div>
    </section>
  );
}
