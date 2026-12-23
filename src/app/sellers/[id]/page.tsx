import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { getAllProducts, getSeller } from "@/lib/repository";

export default async function SellerPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const seller = await getSeller(id);
  if (!seller) notFound();

  const items = (await getAllProducts()).filter((p) => p.sellerId === seller.id);

  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <div className="bg-offwhite px-6 py-10 text-center">
        <h1 className="font-display text-4xl">{seller.displayName}</h1>
        <p className="mt-3 text-sm text-muted">
          {seller.province} · เข้าร่วมปี {seller.joinedYear + 543}
          {seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : " · ยังไม่ยืนยัน"}
        </p>
        <p className="mt-2 text-xs text-muted">เว็บต้นแบบ ยังซื้อขายจริงไม่ได้</p>
      </div>
      <h2 className="mt-12 font-display text-3xl">สินค้าของผู้ขาย ({items.length})</h2>
      <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
