import Link from "next/link";
import { notFound } from "next/navigation";
import { startChat } from "@/app/chat/actions";
import { ProductArt } from "@/components/ProductArt";
import { ProductCard } from "@/components/ProductCard";
import { SubmitButton } from "@/components/SubmitButton";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import { getAllProducts, getCategories, getProduct } from "@/lib/repository";
import { ProductViewTracker } from "@/components/ProductViewTracker";
import { requestTransaction } from "@/app/transactions/actions";
import { createAuthClient } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { submitProductReport } from "@/app/products/actions";

const transactionMessages: Record<string, string> = {
  product_unavailable: "สินค้าชิ้นนี้ถูกจองหรือขายไปแล้ว กรุณาตรวจสอบสถานะอีกครั้ง",
  transaction_failed: "ส่งคำขอไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
  report_submitted: "ส่งรายงานให้ทีมงานตรวจสอบแล้ว ขอบคุณที่ช่วยดูแลตลาดของเรา",
  report_failed: "ส่งรายงานไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
};

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ message?: string }>;
}) {
  const { id } = await params;
  const { message } = await searchParams;
  const product = await getProduct(id);
  if (!product) notFound();

  const [all, categories] = await Promise.all([getAllProducts(), getCategories()]);
  const category = categories.find((item) => item.slug === product.category);
  const related = all.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 4);
  const { seller } = product;

  const authClient = await createAuthClient();
  const { data: auth } = authClient ? await authClient.auth.getClaims() : { data: null };
  const currentUserId = auth?.claims?.sub as string | undefined;

  const [{ data: viewCount }, { data: clickCount }] = supabase
    ? await Promise.all([
        supabase.rpc("get_product_view_count", { p_product_id: product.id }),
        supabase.rpc("get_product_click_count", { p_product_id: product.id }),
      ])
    : [{ data: null }, { data: null }];

  const isValidSellerId = /^[0-9a-f-]{36}$/i.test(seller.id);
  const canRequestTransaction = Boolean(
    currentUserId && currentUserId !== seller.id && isValidSellerId && product.availability === "available",
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <ProductViewTracker productId={product.id} />
      <Link href={`/category/${product.category}`} className="text-sm underline underline-offset-8">
        กลับไปหมวด{category?.nameTh}
      </Link>

      <div className="mt-6 grid min-w-0 gap-6 sm:mt-8 sm:gap-10 md:grid-cols-2">
        <div className="relative aspect-[4/5] min-w-0 overflow-hidden bg-offwhite p-4 text-charcoal sm:p-8 md:p-10">
          {product.imageUrl ? (
            <img src={product.imageUrl} alt={product.title} className="h-full w-full object-contain" />
          ) : (
            <ProductArt category={product.category} label={product.title} />
          )}
          {product.additionalImageUrls && product.additionalImageUrls.length > 0 && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              {product.additionalImageUrls.map((url, index) => (
                <img key={url} src={url} alt={`ภาพรายละเอียดและตำหนิสินค้า ${index + 1}`} className="aspect-square w-full bg-white object-contain p-2" loading="lazy" />
              ))}
            </div>
          )}
        </div>

        <div>
          <h1 className="break-words font-display text-3xl sm:text-4xl">{product.brand}</h1>
          <p className="mt-2 text-lg text-charcoal">{product.title}</p>
          <p className="mt-5 text-2xl font-medium sm:mt-6">{formatThb(product.priceThb)}</p>
          <p className="mt-2 text-xs text-muted">
            {typeof viewCount === "number"
              ? `เข้าชม ${viewCount.toLocaleString("th-TH")} เซสชัน · คลิกดู ${typeof clickCount === "number" ? clickCount.toLocaleString("th-TH") : "—"} ครั้ง`
              : "ยอดเข้าชมจะแสดงเมื่อเชื่อมต่อระบบฐานข้อมูล"}
          </p>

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

          {product.conditionNotes && (
            <section className="mt-6 border-l-2 border-[#a8c52c] bg-offwhite p-4 sm:p-5">
              <h2 className="text-sm font-bold">รายละเอียดสภาพและตำหนิจากผู้ขาย</h2>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-muted">{product.conditionNotes}</p>
            </section>
          )}
          <p className="mt-3 text-[10px] leading-5 text-muted">ภาพและคำอธิบายสภาพมาจากผู้ขาย โปรดตรวจสอบรูปทุกมุมและสอบถามตำหนิเพิ่มเติมก่อนตัดสินใจ</p>

          {message && transactionMessages[message] && (
            <p role="status" className="mt-4 border border-line p-3 text-sm">
              {transactionMessages[message]}
            </p>
          )}

          {isValidSellerId ? (
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              <form action={startChat.bind(null, product.id)}>
                <SubmitButton className="w-full border border-ink px-6 py-4 text-sm">แชทกับร้าน</SubmitButton>
              </form>
            </div>
          ) : (
            <p className="mt-8 border border-line px-6 py-4 text-center text-sm text-muted">
              สินค้าตัวอย่าง ยังแชทไม่ได้
            </p>
          )}

          {canRequestTransaction && (
            <form action={requestTransaction.bind(null, product.id)} className="mt-3">
              <SubmitButton className="w-full border border-ink px-6 py-4 text-sm">
                ขอเปิดรายการยืนยันซื้อขาย
              </SubmitButton>
              <p className="mt-2 text-xs leading-6 text-muted">
                ใช้เมื่อผู้ซื้อและผู้ขายตกลงซื้อขายกันแล้วเท่านั้น เมื่อเปิดรายการ สินค้าจะถูกพักไว้ 72 ชั่วโมง
                ทั้งสองฝ่ายต้องยืนยัน ระบบไม่รับเงินและไม่ตรวจสอบยอดโอน
              </p>
            </form>
          )}

          {currentUserId && currentUserId !== seller.id && product.availability === "reserved" && (
            <p className="mt-3 border border-line p-4 text-sm text-muted">
              สินค้ากำลังอยู่ระหว่างการยืนยันซื้อขาย
              <Link href="/transactions" className="ml-1 underline underline-offset-4">ดูรายการของฉัน</Link>
            </p>
          )}

          {currentUserId && currentUserId !== seller.id && (
            <details className="mt-6 border border-line bg-white p-4">
              <summary className="cursor-pointer text-sm">แจ้งปัญหาเกี่ยวกับประกาศนี้</summary>
              <form action={submitProductReport.bind(null, product.id)} className="mt-4 grid gap-3">
                <label className="text-xs text-muted">
                  เหตุผลในการแจ้ง
                  <select name="reason" required className="mt-1 w-full border border-line bg-ivory px-3 py-3 text-sm text-ink">
                    <option value="suspected_counterfeit">สงสัยว่าเป็นสินค้าปลอม</option>
                    <option value="misleading_information">ข้อมูลสินค้าไม่ตรง</option>
                    <option value="prohibited_item">สินค้าไม่เหมาะสมหรือเป็นสินค้าต้องห้าม</option>
                    <option value="wrong_category">หมวดหมู่ไม่ถูกต้อง</option>
                    <option value="other">อื่น ๆ</option>
                  </select>
                </label>
                <label className="text-xs text-muted">
                  รายละเอียดเพิ่มเติม (ไม่บังคับ)
                  <textarea name="details" maxLength={1000} rows={3} className="mt-1 w-full border border-line bg-ivory p-3 text-sm text-ink" placeholder="ช่วยอธิบายสิ่งที่พบให้ทีมงานเข้าใจ" />
                </label>
                <button className="justify-self-start border border-ink px-5 py-3 text-xs">ส่งรายงานให้แอดมิน</button>
              </form>
            </details>
          )}

          <div className="mt-8 bg-offwhite p-4 text-sm sm:p-6">
            <p className="text-muted">ผู้ขาย</p>
            <p className="mt-1 font-display text-2xl">{seller.displayName}</p>
            <p className="mt-1 text-muted">
              {seller.province}
              {seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : " · ยังไม่ยืนยัน"}
            </p>
            <Link href={`/sellers/${seller.id}`} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-8">
              ดูโปรไฟล์ผู้ขาย
            </Link>
            {isValidSellerId && (
              <Link
                href={seller.storeSlug ? `/store/${seller.storeSlug}` : `/sellers/${seller.id}`}
                className="ml-4 mt-4 inline-flex min-h-11 items-center underline underline-offset-8"
              >
                หน้าร้านค้า
              </Link>
            )}
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14 sm:mt-20">
          <h2 className="font-display text-3xl">สินค้าในหมวดเดียวกัน</h2>
          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4">
            {related.map((item) => <ProductCard key={item.id} product={item} />)}
          </div>
        </section>
      )}
    </div>
  );
}
