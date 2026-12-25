import Link from "next/link";
import { createAuthClient } from "@/lib/auth";
import { cancelTransaction, confirmTransaction, submitSellerReview } from "./actions";

type TransactionRow = {
  id: string;
  reference_id: string;
  product_id: string;
  buyer_id: string;
  seller_id: string;
  status: string;
  buyer_confirmed_at: string | null;
  seller_confirmed_at: string | null;
  created_at: string;
  expires_at: string;
  cancelled_at: string | null;
  product: { title: string; brand: string } | null;
  seller: { display_name: string } | null;
};

const statusText: Record<string, string> = {
  pending: "รอการยืนยันจากอีกฝ่าย",
  verified: "ยืนยันร่วมกันแล้ว",
  cancelled: "ยกเลิกหรือหมดอายุ",
  disputed: "มีข้อโต้แย้ง",
};

const messages: Record<string, string> = {
  requested: "สร้างรายการแล้ว สินค้าถูกพักไว้ระหว่างรอการยืนยัน",
  confirmed: "บันทึกการยืนยันของคุณแล้ว",
  verified: "ทั้งสองฝ่ายยืนยันครบแล้ว รายการซื้อขายเสร็จสมบูรณ์",
  expired: "รายการหมดอายุแล้ว และคืนสถานะสินค้าให้พร้อมขาย",
  cancelled: "ยกเลิกรายการแล้ว และคืนสถานะสินค้าให้พร้อมขาย",
  failed: "ดำเนินการไม่สำเร็จ รายการอาจเปลี่ยนสถานะแล้ว กรุณาโหลดหน้าใหม่",
  review_added: "ขอบคุณสำหรับรีวิว รีวิวของคุณถูกบันทึกแล้ว",
  review_failed: "ส่งรีวิวไม่สำเร็จ รายการนี้อาจมีรีวิวแล้ว หรือยังไม่ใช่รายการที่ยืนยันครบ",
};

function formatDate(value: string) {
  return new Date(value).toLocaleString("th-TH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Bangkok",
  });
}

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;

  if (!supabase || !userId) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-display text-3xl sm:text-4xl">ประวัติการซื้อขาย</h1>
        <p className="mt-4 text-sm text-muted">เข้าสู่ระบบเพื่อดูและยืนยันรายการซื้อขาย</p>
        <Link href="/login" className="mt-6 inline-block bg-ink px-6 py-3 text-ivory">
          เข้าสู่ระบบ
        </Link>
      </section>
    );
  }

  const { data, error } = await supabase
    .from("verified_transactions")
    .select(
      "id, reference_id, product_id, buyer_id, seller_id, status, buyer_confirmed_at, seller_confirmed_at, created_at, expires_at, cancelled_at, product:products(title,brand), seller:sellers(display_name)",
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("อ่านประวัติการซื้อขายไม่สำเร็จ กรุณาตรวจสอบ Migration ของ LUXE MARKET");
  }

  const rows = (data ?? []) as unknown as TransactionRow[];
  const reviewedResult = rows.length
    ? await supabase.from("seller_reviews").select("transaction_id").in("transaction_id", rows.map((row) => row.id))
    : { data: [], error: null };
  if (reviewedResult.error) throw new Error("ตรวจสอบรีวิวเดิมไม่สำเร็จ");
  const reviewedTransactions = new Set((reviewedResult.data ?? []).map((review) => review.transaction_id));

  return (
    <section className="mx-auto w-full max-w-3xl px-3 py-8 sm:px-4 sm:py-12">
      <h1 className="font-display text-4xl">ประวัติการซื้อขาย</h1>
      <p className="mt-3 text-sm leading-7 text-muted">
        รายการจะเสร็จสมบูรณ์เมื่อผู้ซื้อและผู้ขายยืนยันคนละฝั่ง LUXE MARKET ไม่รับฝากเงิน
        ไม่ตรวจสอบการโอนเงินจริง และสถานะนี้ไม่ใช่หลักฐานการชำระเงินจากธนาคาร
      </p>

      {message && messages[message] && (
        <p role="status" className="mt-5 border border-line p-3 text-sm">
          {messages[message]}
        </p>
      )}

      <div className="mt-8 divide-y divide-line border-y border-line">
        {rows.map((row) => {
          const isBuyer = row.buyer_id === userId;
          const isSeller = row.seller_id === userId;
          const hasConfirmed = isBuyer ? row.buyer_confirmed_at : row.seller_confirmed_at;
          const otherConfirmed = isBuyer ? row.seller_confirmed_at : row.buyer_confirmed_at;
          const isParticipant = isBuyer || isSeller;

          return (
            <article key={row.id} className="min-w-0 py-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="break-words font-display text-lg sm:text-xl">
                    {row.product?.brand ?? "สินค้า"} · {row.product?.title ?? row.product_id}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {row.reference_id} · {isBuyer ? "ผู้ซื้อ" : "ผู้ขาย"}
                  </p>
                </div>
                <span className="text-xs">{statusText[row.status] ?? row.status}</span>
              </div>

              <p className="mt-2 text-xs text-muted">
                คู่ค้า: {row.seller?.display_name ?? "ผู้ขาย"} · สร้างเมื่อ {formatDate(row.created_at)}
              </p>

              {row.status === "pending" && (
                <p className="mt-2 text-xs text-muted">
                  กำหนดหมดอายุ: {formatDate(row.expires_at)}
                </p>
              )}

              {row.status === "pending" && isParticipant && !hasConfirmed && (
                <form action={confirmTransaction} className="mt-4">
                  <input type="hidden" name="id" value={row.id} />
                  <button className="min-h-11 bg-ink px-5 py-3 text-sm text-ivory">
                    ยืนยันการซื้อขาย
                  </button>
                </form>
              )}

              {row.status === "pending" && isParticipant && hasConfirmed && (
                <p className="mt-3 text-xs text-muted">
                  {otherConfirmed ? "อีกฝ่ายยืนยันแล้ว กำลังรอระบบปิดรายการ" : "คุณยืนยันแล้ว รออีกฝ่ายยืนยัน"}
                </p>
              )}

              {row.status === "pending" && isParticipant && (
                <form action={cancelTransaction} className="mt-3">
                  <input type="hidden" name="id" value={row.id} />
                  <button className="border border-line px-4 py-2 text-xs text-muted">
                    ยกเลิกรายการ
                  </button>
                </form>
              )}

              {row.status === "verified" && row.cancelled_at === null && (
                <>
                  <p className="mt-3 text-xs text-muted">
                    ยืนยันร่วมกันเมื่อมีการบันทึกครบทั้งสองฝ่าย ไม่ได้หมายถึงระบบตรวจสอบยอดชำระเงินจริง
                  </p>
                  {isBuyer && !reviewedTransactions.has(row.id) && (
                    <form action={submitSellerReview} className="mt-4 grid gap-3 border border-line bg-offwhite p-4">
                      <p className="text-sm font-bold">แบ่งปันประสบการณ์กับร้านนี้</p>
                      <label className="text-xs text-muted">คะแนน
                        <select name="rating" required defaultValue="5" className="mt-1 w-full border border-line bg-white px-3 py-3 text-base text-ink">
                          <option value="5">★★★★★ — ดีมาก</option>
                          <option value="4">★★★★☆ — ดี</option>
                          <option value="3">★★★☆☆ — ปานกลาง</option>
                          <option value="2">★★☆☆☆ — ควรปรับปรุง</option>
                          <option value="1">★☆☆☆☆ — ไม่ประทับใจ</option>
                        </select>
                      </label>
                      <label className="text-xs text-muted">ความคิดเห็น (ไม่บังคับ)
                        <textarea name="comment" rows={3} maxLength={500} className="mt-1 w-full border border-line bg-white p-3 text-base text-ink" placeholder="เล่าประสบการณ์ซื้อขายของคุณ" />
                      </label>
                      <input type="hidden" name="transactionId" value={row.id} />
                      <button className="min-h-11 justify-self-start bg-ink px-5 py-3 text-xs text-ivory">ส่งรีวิว</button>
                    </form>
                  )}
                  {isBuyer && reviewedTransactions.has(row.id) && <p className="mt-3 text-xs text-muted">คุณรีวิวรายการนี้แล้ว ขอบคุณครับ</p>}
                </>
              )}
            </article>
          );
        })}
        {rows.length === 0 && (
          <p className="py-12 text-center text-sm text-muted">ยังไม่มีรายการซื้อขาย</p>
        )}
      </div>
    </section>
  );
}
