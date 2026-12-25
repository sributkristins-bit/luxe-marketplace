import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { formatThb } from "@/lib/format";

type Metric = {product_id:string;title:string;brand:string;price_thb:number;status:string;availability:string;views:number;clicks:number;saves:number};

export default async function SellerDashboardPage() {
  const supabase=await createAuthClient();
  const {data:auth}=supabase?await supabase.auth.getClaims():{data:null};
  const userId=auth?.claims?.sub as string|undefined;
  if(!supabase||!userId) redirect("/login");
  const {data:profile}=await supabase.from("user_profiles").select("account_role").eq("user_id",userId).maybeSingle();
  if(profile?.account_role!=="seller") redirect("/register/seller?message=seller_required");
  const {data,error}=await supabase.rpc("get_seller_dashboard_metrics");
  if(error) throw new Error("เปิดข้อมูลสถิติผู้ขายไม่สำเร็จ");
  const rows=(data??[]) as Metric[];
  const totals=rows.reduce((sum,row)=>({views:sum.views+Number(row.views),clicks:sum.clicks+Number(row.clicks),saves:sum.saves+Number(row.saves)}),{views:0,clicks:0,saves:0});
  const active=rows.filter(row=>row.status==="active").length;
  const pending=rows.filter(row=>row.status==="pending").length;
  return <section className="mx-auto w-full max-w-5xl px-3 py-8 sm:px-6 sm:py-12">
    <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">SELLER TOOLS / PERFORMANCE</p><h1 className="mt-2 font-display text-4xl sm:text-5xl">Your Dashboard</h1></div><div className="flex gap-3"><Link href="/sell" className="text-xs underline underline-offset-4">จัดการสินค้า</Link><Link href="/sell/store" className="text-xs underline underline-offset-4">หน้าร้าน</Link></div></div>
    <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {[["รายการสินค้าทั้งหมด",rows.length],["ขึ้นขายแล้ว",active],["รอตรวจสอบ",pending],["ยอดเข้าชม",totals.views.toLocaleString("th-TH")],["Wishlist",totals.saves.toLocaleString("th-TH")]].map(([label,value])=><div key={label} className="border border-line bg-white p-4"><p className="text-xs text-muted">{label}</p><p className="mt-2 font-display text-3xl">{value}</p></div>)}
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3"><div className="bg-[#d6ff3f] p-4"><p className="text-xs">Product clicks</p><p className="mt-1 font-display text-3xl">{totals.clicks.toLocaleString("th-TH")}</p></div><div className="bg-offwhite p-4"><p className="text-xs text-muted">อัตราคลิกจากยอดเข้าชม</p><p className="mt-1 font-display text-3xl">{totals.views?Math.round(totals.clicks/totals.views*100):0}%</p></div></div>
    <h2 className="mt-10 font-display text-2xl">ผลตอบรับรายสินค้า</h2>
    <div className="mt-4 divide-y divide-line border-y border-line">
      {rows.map(row=><article key={row.product_id} className="flex flex-wrap items-center justify-between gap-4 py-4">
        <div className="min-w-0"><p className="break-words text-sm font-bold">{row.brand} · {row.title}</p><p className="mt-1 text-xs text-muted">{formatThb(row.price_thb)} · {row.status==="active"?"เผยแพร่แล้ว":row.status==="pending"?"รอตรวจสอบ":row.status}</p></div>
        <div className="flex gap-4 text-right text-xs"><span>{Number(row.views).toLocaleString("th-TH")} views</span><span>{Number(row.clicks).toLocaleString("th-TH")} clicks</span><span>{Number(row.saves).toLocaleString("th-TH")} saves</span><Link href={`/sell/${row.product_id}`} className="underline underline-offset-4">แก้ไข</Link></div>
      </article>)}
      {rows.length===0&&<p className="py-12 text-center text-sm text-muted">ยังไม่มีสินค้า เริ่มลงขายชิ้นแรกได้เลย</p>}
    </div>
  </section>;
}
