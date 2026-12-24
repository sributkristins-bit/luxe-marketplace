"use client";

import { useState, type ChangeEvent } from "react";
import { banSeller, baht, changePrice, emptyDb, log, myScore, uid, when, type Banner, type Db, type Listing, type Order, type Report, type Review } from "./store";
import { card, field, primary, secondary } from "./ui";

export function Admin({ db, update }: { db: Db; update: (next: Db) => boolean }) {
  const [sim, setSim] = useState("");
  const pending = db.listings.filter((l: Listing) => l.status === "pending");
  const disputes = db.orders.filter((o: Order) => o.status === "disputed");
  const review = (l: Listing, status: Review) => update(log({
    ...db,
    listings: db.listings.map((x: Listing): Listing => (x.id === l.id ? { ...x, status, certId: status === "approved" ? `MSN-${uid().toUpperCase()}` : undefined, provenance: [...x.provenance, { at: Date.now(), event: status === "approved" ? "ผ่านการตรวจรูป (จำลอง)" : "ไม่ผ่านการตรวจ" }] } : x)),
  }, `${status === "approved" ? "อนุมัติ" : "ปฏิเสธ"}ประกาศ ${l.brand}`));
  const kyc = (status: Review) => db.kyc && update(log({ ...db, kyc: { ...db.kyc, status } }, `KYC ผู้ขาย: ${status}`));
  const settle = (o: Order, status: "released" | "refunded") => update(log({ ...db, orders: db.orders.map((x: Order): Order => (x.id === o.id ? { ...x, status } : x)) }, `ตัดสินข้อพิพาท ${o.title}: ${status === "refunded" ? "คืนเงิน" : "โอนผู้ขาย"}`));
  const banner = (id: string, change: Partial<Banner>) => update({ ...db, banners: db.banners.map((b: Banner) => (b.id === id ? { ...b, ...change } : b)) });
  const target = db.listings.find((l: Listing) => l.id === sim);

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">หน้าแอดมินจำลอง ไม่มีการล็อกสิทธิ์ ใช้ทดลองเท่านั้น</p>
      <details className={card}>
        <summary className="cursor-pointer font-medium">จัดการแบนเนอร์ ({db.banners.length})</summary>
        {db.banners.map((b: Banner, i: number) => (
          <div key={b.id} className="border-b border-line py-2">
            <input aria-label={`หัวข้อแบนเนอร์ ${i + 1}`} value={b.title} maxLength={60} onChange={(e: ChangeEvent<HTMLInputElement>) => banner(b.id, { title: e.target.value })} className={field} />
            <input aria-label={`คำอธิบายแบนเนอร์ ${i + 1}`} value={b.subtitle} maxLength={100} onChange={(e: ChangeEvent<HTMLInputElement>) => banner(b.id, { subtitle: e.target.value })} className={field} />
            <button type="button" className="cursor-pointer text-alert underline" onClick={() => update({ ...db, banners: db.banners.filter((x: Banner) => x.id !== b.id) })}>ลบสไลด์</button>
          </div>
        ))}
        <button type="button" className={`${secondary} mt-2`} onClick={() => update({ ...db, banners: [...db.banners, { id: uid(), title: "แคมเปญใหม่", subtitle: "" }] })}>เพิ่มสไลด์</button>
      </details>
      <section className={card}>
        <h3 className="font-display text-2xl">อนุมัติ KYC</h3>
        {db.buyer?.fullStatus === "pending" && (
          <div className="py-2">
            <p>ผู้ซื้อ: {db.buyer.name} · {db.buyer.contact}</p>
            <button type="button" className={primary} onClick={() => db.buyer && update(log({ ...db, buyer: { ...db.buyer, full: true, fullStatus: "approved" } }, "อนุมัติ KYC ผู้ซื้อ"))}>อนุมัติผู้ซื้อ</button>
          </div>
        )}
        {db.kyc?.status === "pending" ? (
          <div className="py-2">
            <p>ผู้ขาย: {db.kyc.name} · {db.kyc.phone} · {db.kyc.contact}</p>
            <div className="my-2 flex gap-2">
              <img src={db.kyc.idImage} alt="รูปบัตร (ทดลอง)" className="h-28 object-contain" />
              <img src={db.kyc.selfie} alt="รูปคู่บัตร (ทดลอง)" className="h-28 object-contain" />
            </div>
            <div className="flex gap-2">
              <button type="button" className={primary} onClick={() => kyc("approved")}>อนุมัติ KYC</button>
              <button type="button" className={secondary} onClick={() => kyc("rejected")}>ปฏิเสธ KYC</button>
            </div>
          </div>
        ) : db.buyer?.fullStatus !== "pending" && <p className="text-muted">ไม่มีรายการรอตรวจ</p>}
      </section>
      <section className={card}>
        <h3 className="font-display text-2xl">อนุมัติประกาศ ({pending.length})</h3>
        {pending.map((l: Listing) => (
          <div key={l.id} className="border-t border-line py-3">
            <p>{l.brand} · {l.title} · {l.seller} · {baht(l.price)}</p>
            <div className="my-2 flex gap-2 overflow-x-auto">{l.photos.map((p, i) => <img key={i} src={p.src} alt={p.label} className="h-28" />)}</div>
            <div className="flex gap-2">
              <button type="button" className={primary} onClick={() => review(l, "approved")}>อนุมัติประกาศ</button>
              <button type="button" className={secondary} onClick={() => review(l, "rejected")}>ปฏิเสธประกาศ</button>
            </div>
          </div>
        ))}
      </section>
      <section className={card}>
        <h3 className="font-display text-2xl">คิวของปลอม ({db.reports.length}) / ข้อพิพาท ({disputes.length})</h3>
        {db.reports.map((r: Report) => (
          <div key={r.id} className="border-t border-line py-3">
            <p>{r.title}: {r.reason}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="cursor-pointer bg-alert px-4 py-2 text-ivory" onClick={() => update(banSeller(db, r.listingId))}>ของปลอม: แบนถาวรและคืนเงิน</button>
              <button type="button" className={secondary} onClick={() => update(log({ ...db, reports: db.reports.filter((x: Report) => x.id !== r.id) }, `ยกคำร้อง ${r.title}`))}>ยกคำร้อง</button>
            </div>
          </div>
        ))}
        {disputes.map((o: Order) => (
          <div key={o.id} className="border-t border-line py-3">
            <p>{o.title}: {o.disputeReason}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={primary} onClick={() => settle(o, "refunded")}>คืนเงิน 100%</button>
              <button type="button" className={secondary} onClick={() => settle(o, "released")}>โอนให้ผู้ขาย</button>
              <button type="button" className={secondary} onClick={() => update(banSeller(db, o.listingId))}>แบนและคืนเงิน</button>
            </div>
          </div>
        ))}
      </section>
      <section className={card}>
        <h3 className="font-display text-2xl">เครดิตสกอร์ของฉัน: {myScore(db)}</h3>
        <div className="mt-2 flex gap-2">
          <button type="button" className={secondary} onClick={() => update(log({ ...db, scoreAdjust: db.scoreAdjust - 5 }, "ปรับเครดิต -5"))}>-5 คะแนน</button>
          <button type="button" className={secondary} onClick={() => update(log({ ...db, scoreAdjust: db.scoreAdjust + 5 }, "ปรับเครดิต +5"))}>+5 คะแนน</button>
        </div>
      </section>
      <section className={card}>
        <h3 className="font-display text-2xl">ทดสอบ Price-Drop</h3>
        <select aria-label="สินค้าที่จะลดราคา" value={sim} onChange={(e: ChangeEvent<HTMLSelectElement>) => setSim(e.target.value)} className={field}>
          <option value="">เลือกสินค้า</option>
          {db.listings.map((l: Listing) => <option key={l.id} value={l.id}>{l.brand} · {l.title} · {baht(l.price)}</option>)}
        </select>
        <button type="button" className={`${secondary} mt-2`} disabled={!target} onClick={() => target && update(changePrice(db, target.id, Math.round(target.price * 0.9)))}>ลดราคา 10%</button>
      </section>
      <details className={card}>
        <summary className="cursor-pointer font-medium">Audit Log ({db.audit.length})</summary>
        <ol className="mt-2 max-h-64 overflow-y-auto">{db.audit.map((a, i) => <li key={i} className="border-b border-line py-1">{when(a.at)} · {a.text}</li>)}</ol>
      </details>
      <button type="button" className="cursor-pointer border border-alert px-4 py-2 text-alert" onClick={() => { try { window.localStorage.removeItem("maison-draft-v1"); } catch {} update(emptyDb()); }}>Reset Seed Data</button>
    </div>
  );
}
