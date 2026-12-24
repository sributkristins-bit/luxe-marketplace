import Link from "next/link";
import { notFound } from "next/navigation";
import { startChat } from "@/app/chat/actions";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { SubmitButton } from "@/components/SubmitButton";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import { getAllProducts, getCategories, getProduct } from "@/lib/repository";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id);
  if (!product) notFound();

  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const category = categories.find((c) => c.slug === product.category);
  const related = all.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4);
  const { seller } = product;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href={`/category/${product.category}`} className="text-sm underline underline-offset-8">
        กลับไปหมวด{category?.nameTh}
      </Link>
      <div className="mt-8 grid gap-10 md:grid-cols-2">
        <div className="aspect-[4/5] bg-offwhite p-12 text-charcoal">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover" />
          ) : (
            <ProductArt category={product.category} label={product.title} />
          )}
        </div>
        <div>
          <h1 className="font-display text-4xl">{product.brand}</h1>
          <p className="mt-2 text-lg text-charcoal">{product.title}</p>
          <p className="mt-6 text-2xl font-medium">{formatThb(product.priceThb)}</p>
          <dl className="mt-8 divide-y divide-line border-y border-line text-sm">
            {[
              ["สถานะ", availabilityLabel[product.availability ?? "available"]],
              ["สภาพ", conditionLabel[product.condition]],
              ["หมวดหมู่", category?.nameTh],
              ["ลงขายเมื่อ", new Date(product.listedAt).toLocaleDateString("th-TH", { dateStyle: "long", timeZone: "UTC" })],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-between gap-4 py-4">
                <dt className="text-muted">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {/^[0-9a-f-]{36}$/.test(seller.id) ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <form action={startChat.bind(null, product.id, false)}>
                <SubmitButton className="w-full border border-ink px-6 py-4 text-sm">แชทกับร้าน</SubmitButton>
              </form>
              {(product.availability ?? "available") === "available" && (
                <form action={startChat.bind(null, product.id, true)}>
                  <SubmitButton className="w-full bg-ink px-6 py-4 text-sm text-ivory hover:bg-charcoal">จองสินค้า</SubmitButton>
                </form>
              )}
            </div>
          ) : (
            <p className="mt-8 border border-line px-6 py-4 text-center text-sm text-muted">สินค้าตัวอย่าง ยังแชทและจองไม่ได้</p>
          )}
          <div className="mt-8 bg-offwhite p-6 text-sm">
            <p className="text-muted">ผู้ขาย</p>
            <p className="mt-1 font-display text-2xl">{seller.displayName}</p>
            <p className="mt-1 text-muted">
              {seller.province}
              {seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : " · ยังไม่ยืนยัน"}
            </p>
            <Link href={`/sellers/${seller.id}`} className="mt-4 inline-block underline underline-offset-8">ดูโปรไฟล์ผู้ขาย</Link>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-3xl">สินค้าในหมวดเดียวกัน</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
