import Link from "next/link";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { deleteSavedSearch } from "./actions";

type SavedSearch = { id:string; name:string; query:string|null; brand:string|null; category_slug:string|null; condition:string|null; min_price:number|null; max_price:number|null; created_at:string };

function resultUrl(item: SavedSearch) {
  const params = new URLSearchParams();
  if (item.query) params.set("q", item.query);
  if (item.brand) params.set("brand", item.brand);
  if (item.category_slug) params.set("category", item.category_slug);
  if (item.condition) params.set("condition", item.condition);
  if (item.min_price !== null) params.set("min", String(item.min_price));
  if (item.max_price !== null) params.set("max", String(item.max_price));
  const query = params.toString();
  return `/products${query ? `?${query}` : ""}`;
}

export default async function SavedSearchesPage({ searchParams }: { searchParams:Promise<{message?:string}> }) {
  const {message}=await searchParams;
  const supabase=await createAuthClient();
  const {data:auth}=supabase?await supabase.auth.getClaims():{data:null};
  const userId=auth?.claims?.sub as string|undefined;
  if(!supabase||!userId) redirect("/login");
  const {data,error}=await supabase.from("saved_searches").select("id,name,query,brand,category_slug,condition,min_price,max_price,created_at").eq("user_id",userId).order("created_at",{ascending:false});
  if(error) throw new Error("อ่านการค้นหาที่บันทึกไว้ไม่สำเร็จ");
  const rows=(data??[]) as SavedSearch[];
  return <section className="mx-auto w-full max-w-3xl px-3 py-8 sm:px-6 sm:py-12">
    <p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">YOUR EDIT / SEARCH ALERTS</p>
    <h1 className="mt-2 font-display text-4xl sm:text-5xl">Saved Searches</h1>
    <p className="mt-3 text-sm text-muted">เมื่อมีประกาศใหม่ที่ตรงกับเงื่อนไข ระบบจะแจ้งเตือนใน Notifications</p>
    {message==="saved"&&<p role="status" className="mt-4 border border-line p-3 text-sm">บันทึกการค้นหาแล้ว</p>}
    {message==="failed"&&<p role="status" className="mt-4 border border-line p-3 text-sm">ลบรายการไม่สำเร็จ</p>}
    <div className="mt-8 divide-y divide-line border-y border-line">
      {rows.map(item=><article key={item.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
        <div className="min-w-0"><p className="font-bold">{item.name}</p><p className="mt-1 break-words text-xs text-muted">{[item.brand,item.category_slug,item.condition,item.min_price!==null?`฿${item.min_price.toLocaleString("en-US")}+`:null,item.max_price!==null?`ถึง ฿${item.max_price.toLocaleString("en-US")}`:null].filter(Boolean).join(" · ")||"ทุกสินค้า"}</p></div>
        <div className="flex gap-4 text-xs"><Link href={resultUrl(item)} className="underline underline-offset-4">ดูผลลัพธ์ ↗</Link><form action={deleteSavedSearch}><input type="hidden" name="id" value={item.id}/><button className="underline underline-offset-4 text-muted">ลบ</button></form></div>
      </article>)}
      {rows.length===0&&<p className="py-16 text-center text-sm text-muted">ยังไม่มีการค้นหาที่บันทึกไว้ ไปที่หน้าสินค้าแล้วกด “บันทึกการค้นหา”</p>}
    </div>
  </section>;
}
