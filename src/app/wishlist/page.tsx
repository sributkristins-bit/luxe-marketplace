import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { createAuthClient } from "@/lib/auth";
import { getAllProducts } from "@/lib/repository";

export default async function WishlistPage() {
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;
  if (!supabase || !userId) redirect("/login?message=wishlist_login");

  const { data, error } = await supabase.from("wishlist_items")
    .select("product_id, created_at").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw new Error("อ่านรายการที่บันทึกไว้ไม่สำเร็จ");
  const savedIds = new Set((data ?? []).map((row) => row.product_id));
  const products = (await getAllProducts()).filter((product) => savedIds.has(product.id));

  return (
    <section className="mx-auto w-full max-w-6xl px-3 py-8 sm:px-6 sm:py-12">
      <p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">YOUR EDIT / SAVED PIECES</p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl">Wishlist</h1>
      <p className="mt-3 text-sm text-muted">เก็บชิ้นที่ชอบไว้กลับมาดูได้ทุกเมื่อ</p>
      {products.length ? (
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <div className="mt-8 border-y border-line py-16 text-center">
          <p className="font-display text-2xl">ยังไม่มีชิ้นที่บันทึกไว้</p>
          <p className="mt-2 text-sm text-muted">กดรูปหัวใจบนสินค้าที่คุณสนใจ เพื่อเก็บไว้ในหน้านี้</p>
          <Link href="/products" className="mt-6 inline-flex min-h-11 items-center bg-ink px-6 text-sm text-ivory">EXPLORE THE EDIT ↗</Link>
        </div>
      )}
    </section>
  );
}
