import { BrandsExplorer } from "@/components/BrandsExplorer";
import { brandGroups, allBrands } from "@/lib/brands";
import { getAllProducts } from "@/lib/repository";

export const revalidate = 60;

export default async function BrandsPage() {
  const products = await getAllProducts();
  const known = new Set(allBrands.map((brand) => brand.toLocaleLowerCase()));
  const customCounts = new Map<string, number>();

  for (const product of products) {
    const name = product.brand.trim();
    if (!name || known.has(name.toLocaleLowerCase())) continue;
    customCounts.set(name, (customCounts.get(name) ?? 0) + 1);
  }

  const customBrands = Array.from(customCounts, ([name, count]) => ({ name, count }))
    .sort((a, b) => a.name.localeCompare(b.name, "th"));

  return (
    <main className="mx-auto w-full max-w-6xl px-3 py-8 sm:px-6 md:py-16">
      <div className="border-b border-line pb-8 md:pb-12">
        <p className="text-[10px] tracking-[0.28em] text-muted">THE LUXE MARKET DIRECTORY</p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl md:text-6xl">เลือกชมแบรนด์</h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-muted md:text-base">
          สำรวจแบรนด์ที่คัดสรร ตั้งแต่เมซงระดับตำนาน แบรนด์นิชและดีไซเนอร์อิสระ
          ไปจนถึงแบรนด์ไทย ค้นหาชื่อที่ต้องการแล้วเลือกชมสินค้าจากแบรนด์นั้นได้ทันที
        </p>
      </div>
      <div className="py-8 md:py-10">
        <BrandsExplorer groups={brandGroups} customBrands={customBrands} />
      </div>
    </main>
  );
}
