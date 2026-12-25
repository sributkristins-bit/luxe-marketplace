"use client";

import { useState, type ChangeEvent } from "react";
import { HOUR, baht, banSeller, isMine, log, uid, when, type Db, type Listing, type Offer, type Order, type OrderStatus } from "./store";
import { card, field, primary, secondary } from "./ui";

const labels: Record<OrderStatus, string> = {
  awaiting_payment: "รอชำระเงิน", held: "พักเงินกลาง", shipped: "จัดส่งแล้ว", center: "ตรวจที่ศูนย์กลาง", delivered: "ตรวจรับภายใน 48 ชม.",
  released: "โอนเงินสุทธิให้ผู้ขายแล้ว", disputed: "ข้อพิพาท: ระงับการโอน", refunded: "คืนเงินผู้ซื้อแล้ว",
};
const meetupChecks = ["สินค้าตรงกับรูปทุกจุด", "Serial / Date Code ตรงกัน", "อุปกรณ์ครบตามประกาศ", "นัดในที่สาธารณะและไม่จ่ายเงินนอกระบบ"];
const offerLabel: Record<Offer["status"], string> = { pending: "รอผู้ขาย", countered: "ผู้ขายเสนอกลับ", accepted: "ตกลงแล้ว", declined: "ปฏิเสธ", used: "ใช้สั่งซื้อแล้ว" };

export function Orders({ db, update, open, chat }: { db: Db; update: (next: Db) => boolean; open: (id: string) => void; chat: (id: string) => void }) {
  const [counter, setCounter] = useState<Record<string, string>>({});
  const [note, setNote] = useState("");

  const patch = (id: string, change: Partial<Order>, text: string) =>
    update(log({ ...db, orders: db.orders.map((o: Order): Order => (o.id === id ? { ...o, ...change } : o)) }, text));
  const answer = (id: string, status: Offer["status"], amount?: number) =>
    update(log({ ...db, offers: db.offers.map((o: Offer): Offer => (o.id === id ? { ...o, status, counter: amount ?? o.counter, at: Date.now() } : o)) }, `ข้อเสนอ: ${offerLabel[status]}`));
  const share = (o: Order) => {
    const text = `นัดรับสินค้า ${o.title} (${o.shipping}) สถานะ: ${labels[o.status]}`;
    const fail = () => setNote(`คัดลอกไม่ได้ ส่งข้อความนี้เอง: ${text}`);
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => setNote("คัดลอกสถานะนัดหมายแล้ว ส่งให้คนใกล้ชิดได้"), fail);
    else fail();
  };
  const relist = (o: Order) => {
    const old = db.listings.find((l: Listing) => l.id === o.listingId);
    if (!old || db.kyc?.status !== "approved") return setNote("ต้องยืนยันตัวตนผู้ขายก่อนส่งต่อ");
    const item: Listing = { ...old, id: uid(), seller: db.kyc.name, score: undefined, status: "pending", certId: undefined, provenance: [...old.provenance, { at: Date.now(), event: "ส่งต่อให้เจ้าของใหม่ลงขาย" }] };
    update(log({ ...db, listings: [item, ...db.listings], orders: db.orders.map((x: Order) => (x.id === o.id ? { ...x, relisted: true } : x)) }, `ส่งต่อ ${o.title}`));
    setNote("สร้างประกาศใหม่แล้ว รออนุมัติ (ใช้รูปเดิม แอดมินควรตรวจป้ายชื่อใหม่)");
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">จำลองทั้งหมด ไม่มีการจ่ายหรือพักเงินจริง</p>
      {note && <p role="status" className="border border-gold p-3 text-sm">{note}</p>}
      {db.offers.length > 0 && <h3 className="font-display text-2xl">ข้อเสนอราคา</h3>}
      {db.offers.map((o: Offer) => {
        const expired = o.status !== "used" && o.status !== "declined" && Date.now() - o.at >= 24 * HOUR;
        const item = db.listings.find((l: Listing) => l.id === o.listingId);
        const seller = item ? isMine(db, item) : false;
        return (
          <div key={o.id} className={card}>
            <p>{o.title} · เสนอ {baht(o.amount)}{o.counter ? ` · เสนอกลับ ${baht(o.counter)}` : ""}</p>
            <p className="text-muted">{expired ? "หมดอายุ" : offerLabel[o.status]}</p>
            {!expired && o.status === "pending" && (
              <div className="mt-2 grid gap-2">
                <p className="text-muted">{seller ? "คุณคือผู้ขาย" : "จำลองการตอบของผู้ขาย"}</p>
                <div className="flex gap-2">
                  <button type="button" className={primary} onClick={() => answer(o.id, "accepted")}>Accept</button>
                  <button type="button" className={secondary} onClick={() => answer(o.id, "declined")}>Decline</button>
                </div>
                <div className="flex gap-2">
                  <input type="number" aria-label="ราคาเสนอกลับ" value={counter[o.id] ?? ""} onChange={(e: ChangeEvent<HTMLInputElement>) => setCounter({ ...counter, [o.id]: e.target.value })} className={field} />
                  <button type="button" className={secondary} onClick={() => { const n = Math.trunc(Number(counter[o.id])); if (n > o.amount) answer(o.id, "countered", n); else setNote("ราคาเสนอกลับต้องสูงกว่าข้อเสนอ"); }}>Counter</button>
                </div>
              </div>
            )}
            {!expired && o.status === "countered" && (
              <div className="mt-2 flex gap-2">
                <button type="button" className={primary} onClick={() => answer(o.id, "accepted")}>ผู้ซื้อ: ยอมรับราคา</button>
                <button type="button" className={secondary} onClick={() => answer(o.id, "declined")}>ไม่ยอมรับ</button>
              </div>
            )}
            {!expired && o.status === "accepted" && <button type="button" className={`${secondary} mt-2`} onClick={() => open(o.listingId)}>ไปสั่งซื้อในราคาที่ตกลง</button>}
          </div>
        );
      })}
      <h3 className="font-display text-2xl">คำสั่งซื้อ</h3>
      {db.orders.length === 0 && <p className={card}>ยังไม่มีคำสั่งซื้อ</p>}
      {db.orders.map((o: Order) => {
        const meetup = o.shipping.startsWith("นัดรับ");
        const fee = Math.round(o.price * o.feeRate);
        const left = o.deliveredAt ? Math.max(0, Math.ceil(48 - (Date.now() - o.deliveredAt) / HOUR)) : 48;
        const checked = !meetup || o.checks.length === meetupChecks.length;
        return (
          <div key={o.id} className={card}>
            <p className="font-display text-xl">{o.title} · {baht(o.price)}</p>
            <p className="text-muted">{o.selling ? "คุณขาย" : "คุณซื้อ"} · {o.shipping}{o.viaCenter ? " · ผ่านศูนย์ตรวจ" : ""}</p>
            <p className={`mt-2 font-medium ${o.status === "disputed" ? "text-alert" : o.status === "released" ? "text-verified" : ""}`}>{labels[o.status]}</p>
            {o.paidAt && <p className="text-muted">ชำระ {when(o.paidAt)}</p>}
            {o.status === "disputed" && <p>เหตุผล: {o.disputeReason}</p>}
            {o.status === "released" && <p>ผู้ขายได้รับ {baht(o.price - fee)} (หักค่าบริการ {baht(fee)})</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {o.status === "awaiting_payment" && <button type="button" className={primary} onClick={() => patch(o.id, { status: "held", paidAt: Date.now() }, `ชำระเงิน ${o.title}`)}>ผู้ซื้อ: ชำระเงิน</button>}
              {o.status === "held" && <button type="button" className={primary} onClick={() => patch(o.id, { status: "shipped", shippedAt: Date.now() }, `จัดส่ง ${o.title}`)}>{meetup ? "ผู้ขาย: พร้อมนัดรับ" : "ผู้ขาย: จัดส่งแล้ว"}</button>}
              {o.status === "shipped" && o.viaCenter && <button type="button" className={primary} onClick={() => patch(o.id, { status: "center" }, `ถึงศูนย์ตรวจ ${o.title}`)}>ศูนย์: รับสินค้าเข้าตรวจ</button>}
              {(o.status === "center" || (o.status === "shipped" && !o.viaCenter)) && <button type="button" className={primary} onClick={() => patch(o.id, { status: "delivered", deliveredAt: Date.now() }, `ผู้ซื้อรับ ${o.title}`)}>{o.status === "center" ? "ศูนย์: ผ่านตรวจ ส่งถึงผู้ซื้อ" : "ผู้ซื้อ: ได้รับของ เริ่มตรวจ"}</button>}
            </div>
            {o.status === "delivered" && (
              <div className="mt-2 space-y-2">
                <p>เหลือเวลาตรวจประมาณ {left} ชม.</p>
                {meetup && (
                  <fieldset>
                    <legend className="font-medium">Meetup Safety Kit: เช็กให้ครบก่อนปล่อยเงิน</legend>
                    {meetupChecks.map((c, i) => <label key={c} className="block"><input type="checkbox" checked={o.checks.includes(i)} onChange={() => patch(o.id, { checks: o.checks.includes(i) ? o.checks.filter((n: number) => n !== i) : [...o.checks, i] }, `เช็กลิสต์ ${o.title}`)} /> {c}</label>)}
                  </fieldset>
                )}
                <button type="button" className={primary} disabled={!checked} onClick={() => patch(o.id, { status: "released" }, `โอนเงินให้ผู้ขาย ${o.title}`)}>ผู้ซื้อ: ยอมรับและปล่อยเงิน</button>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={secondary} onClick={() => patch(o.id, { status: "released" }, `จำลองครบ 48 ชม. ${o.title}`)}>จำลองครบ 48 ชม.</button>
                  <button type="button" className={secondary} onClick={() => patch(o.id, { status: "disputed", disputeReason: "สินค้าไม่ตรง / สงสัยของปลอม" }, `เปิดข้อพิพาท ${o.title}`)}>เปิดข้อพิพาท</button>
                </div>
              </div>
            )}
            {o.status === "released" && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span>รีวิวผู้ขาย:</span>
                {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" aria-label={`${n} ดาว`} onClick={() => patch(o.id, { stars: n }, `รีวิว ${n} ดาว`)} className="w-9 cursor-pointer text-lg">{n <= (o.stars ?? 0) ? "★" : "☆"}</button>)}
                {!o.selling && !o.relisted && <button type="button" className={secondary} onClick={() => relist(o)}>Relist ส่งต่อชิ้นนี้</button>}
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={secondary} onClick={() => chat(o.listingId)}>แชท / แนบหลักฐาน</button>
              {meetup && <button type="button" className={secondary} onClick={() => share(o)}>แชร์สถานะนัดหมาย</button>}
              {o.status === "disputed" && !o.selling && <button type="button" className={secondary} onClick={() => update(banSeller(db, o.listingId))}>จำลองแอดมิน: ของปลอม คืนเงินและแบน</button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
