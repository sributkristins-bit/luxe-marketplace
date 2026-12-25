import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";
import { getAllProducts } from "@/lib/repository";
import { SellerReputation } from "@/components/SellerReputation";

export default async function StorefrontPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!supabase) notFound();

  const { data: seller, error } = await supabase.from("sellers")
    .select("id, display_name, province, joined_year, is_verified, bio, avatar_path, banner_path, store_slug")
    .eq("store_slug", slug).maybeSingle();
  if (error || !seller) notFound();

  const [allProducts, sales] = await Promise.all([
    getAllProducts(),
    supabase.rpc("get_seller_verified_sales", { p_seller_id: seller.id }),
  ]);
  const items = allProducts.filter((product) => product.sellerId === seller.id);
  const storage = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/seller-assets/`;
  const avatar = seller.avatar_path ? `${storage}${seller.avatar_path}` : null;
  const banner = seller.banner_path ? `${storage}${seller.banner_path}` : null;

  return <section className="mx-auto w-full max-w-6xl px-3 py-6 sm:px-6 sm:py-12">
    <div className="relative min-h-44 overflow-hidden bg-stone sm:min-h-64">
      {banner ? <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover"/> : <div className="banner absolute inset-0"/>}
      <div className="absolute inset-0 bg-black/20"/>
      <p className="absolute bottom-5 left-5 text-xs tracking-[0.3em] text-white sm:bottom-8 sm:left-8">LUXE MARKET / SELLER STORE</p>
    </div>
    <div className="relative -mt-10 flex flex-col items-center gap-4 px-4 text-center sm:-mt-14">
      {avatar ? <img src={avatar} alt="" className="h-20 w-20 rounded-full border-4 border-ivory bg-white object-cover sm:h-28 sm:w-28"/> : <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-ivory bg-offwhite font-display text-3xl sm:h-28 sm:w-28">{seller.display_name.slice(0,1)}</div>}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl">{seller.display_name}</h1>
        <p className="mt-2 text-sm text-muted">{seller.province} · เปิดร้านปี {seller.joined_year + 543}{seller.is_verified ? " · ผู้ขายผ่านการตรวจสอบ" : " · ยังไม่ยืนยันตัวตน"}</p>
        {seller.bio && <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-charcoal">{seller.bio}</p>}
      </div>
    </div>
    <div className="mx-auto mt-8 grid max-w-xl grid-cols-2 border-y border-line py-5 text-center">
      <div><p className="font-display text-3xl">{items.length}</p><p className="text-xs text-muted">สินค้าที่ลงขาย</p></div>
      <div><p className="font-display text-3xl">{sales.error ? "—" : sales.data ?? 0}</p><p className="text-xs text-muted">รายการขายที่ยืนยันร่วมกัน</p></div>
    </div>
    <p className="mx-auto mt-4 max-w-2xl text-center text-xs leading-6 text-muted">รายการขายที่ยืนยันร่วมกันเป็นการยืนยันจากผู้ซื้อและผู้ขาย ไม่ใช่หลักฐานการชำระเงินที่ตรวจสอบจากธนาคาร</p>
    <SellerReputation sellerId={seller.id} />
    <h2 className="mt-12 font-display text-3xl">สินค้าจากร้านนี้ ({items.length})</h2>
    {items.length ? <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-y-10 lg:grid-cols-4">{items.map(item => <ProductCard key={item.id} product={item}/>)}</div> : <p className="py-16 text-center text-sm text-muted">ร้านนี้ยังไม่มีสินค้าที่เผยแพร่</p>}
  </section>;
}
