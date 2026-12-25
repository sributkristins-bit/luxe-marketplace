"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Stage } from "./Stage";
import { FULL_KYC_FROM, HOUR, baht, feeTier, isMine, log, scoreOf, slotsFor, tier, uid, when, type Db, type Listing, type Offer } from "./store";
import { card, field, primary, secondary } from "./ui";

export function Detail({ db, item, update, ordered, register, chat }: { db: Db; item: Listing; update: (next: Db) => boolean; ordered: () => void; register: () => void; chat: () => void }) {
  const [shipping, setShipping] = useState(item.shipping[0] ?? "");
  const [center, setCenter] = useState(false);
  const [zoom, setZoom] = useState("");
  const [offering, setOffering] = useState(false);
  const [notice, setNotice] = useState("");
  const title = `${item.brand} · ${item.title}`;
  const mine = isMine(db, item);
  const score = scoreOf(db, item);
  const accepted = db.offers.find((o: Offer) => o.listingId === item.id && o.status === "accepted" && Date.now() - o.at < 24 * HOUR);
  const price = accepted ? accepted.counter ?? accepted.amount : item.price;
  const needFull = price >= FULL_KYC_FROM || shipping.startsWith("นัดรับ");
  const sold = db.orders.some((o) => o.listingId === item.id && o.status !== "refunded");

  const buy = () => {
    const next: Db = {
      ...db,
      offers: db.offers.map((o: Offer): Offer => (o.id === accepted?.id ? { ...o, status: "used" } : o)),
      orders: [{ id: uid(), listingId: item.id, title, price, shipping, viaCenter: center, status: "awaiting_payment", feeRate: feeTier(score).rate, selling: false, checks: [] }, ...db.orders],
    };
    if (update(log(next, `สั่งซื้อ ${title} ${baht(price)}`))) ordered();
  };
  const offer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const amount = Math.trunc(Number(new FormData(e.currentTarget).get("amount")));
    if (amount < item.minOffer || amount >= item.price) return setNotice(`เสนอได้ตั้งแต่ ${baht(item.minOffer)} ถึงต่ำกว่า ${baht(item.price)}`);
    update(log({ ...db, offers: [{ id: uid(), listingId: item.id, title, amount, status: "pending", at: Date.now() }, ...db.offers] }, `ยื่นข้อเสนอ ${title} ${baht(amount)}`));
    setOffering(false);
    setNotice("ส่งข้อเสนอแล้ว หมดอายุใน 24 ชม. ดูในแท็บคำสั่งซื้อ");
  };
  const report = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const reason = String(new FormData(form).get("reason") ?? "").trim();
    update(log({ ...db, reports: [{ id: uid(), listingId: item.id, title, reason }, ...db.reports] }, `รายงานสินค้า ${title}`));
    form.reset();
    setNotice("ส่งรายงานเข้าคิวแอดมินแล้ว");
  };
  const copy = () => {
    navigator.clipboard?.writeText(item.certId ?? "").then(() => setNotice("คัดลอก Certificate ID แล้ว"), () => setNotice("คัดลอกไม่ได้ เลือกข้อความแล้วคัดลอกเอง"));
  };
  const rows = (list: string[][]) => (
    <dl>{list.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-line py-2"><dt className="text-muted">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl>
  );

  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="min-w-0">
        <Stage photos={item.photos} title={title} tag={`${item.grade} · ${baht(price)}`} />
        <p className="mt-3 text-xs text-muted">ปัดดูรูปทั้งหมด แตะเพื่อซูม</p>
        <div className="mt-1 flex snap-x gap-2 overflow-x-auto">
          {item.photos.map((p, i) => (
            <button key={i} type="button" aria-label={`ขยาย ${p.label}`} onClick={() => setZoom(p.src)} className="w-24 shrink-0 cursor-zoom-in snap-start bg-offwhite">
              <img src={p.src} alt={p.label} className="aspect-square w-full object-contain" />
            </button>
          ))}
        </div>
        {zoom && (
          <div className="mt-2 max-h-96 overflow-auto border border-line">
            <button type="button" className={secondary} onClick={() => setZoom("")}>ปิดภาพขยาย</button>
            <img src={zoom} alt="ภาพขยาย เลื่อนเพื่อดูรายละเอียด" className="w-[200%] max-w-none" />
          </div>
        )}
      </div>
      <div className="min-w-0 space-y-3">
        <p className="text-2xl font-medium">{baht(price)} {accepted && <span className="text-sm text-verified">ราคาที่ตกลง (ใช้ได้ 24 ชม.)</span>}</p>
        <p className="text-sm">{item.grade}{item.size ? ` · ${item.size}` : ""} · <span className={score >= 80 ? "text-verified" : "text-muted"}>เครดิตผู้ขาย {score} ({tier(score)})</span></p>
        <details className={card}>
          <summary className="cursor-pointer font-medium">รายละเอียดและตำหนิ</summary>
          {rows([["ผู้ขาย", item.seller], ["ปีที่ผลิต", item.year], ["Serial / Date Code", item.serial], ["ตำหนิ", item.defects], ["อุปกรณ์", item.fullSet ? "มีอุปกรณ์" : "ไม่มีอุปกรณ์เพิ่มเติม"]])}
        </details>
        <details className={card}>
          <summary className="cursor-pointer font-medium">ผลตรวจ Dossier และใบรับรอง</summary>
          <p className="my-2 text-muted">การตรวจรูปแบบจำลอง ไม่ใช่การรับรองของแท้</p>
          {rows(slotsFor[item.category].map((s) => [s.label, item.status === "approved" ? "ผ่านการตรวจรูป (จำลอง)" : "รอตรวจ"]))}
          {item.certId && <p className="mt-2 flex flex-wrap items-center gap-2">Certificate ID <code>{item.certId}</code><button type="button" className={secondary} onClick={copy}>คัดลอก</button></p>}
        </details>
        <details className={card}>
          <summary className="cursor-pointer font-medium">ประวัติมือ (Provenance)</summary>
          <ol className="mt-2 border-l border-gold pl-3">{item.provenance.map((p, i) => <li key={i} className="py-1">{when(p.at)} · {p.event}</li>)}</ol>
        </details>
        <details className={card}>
          <summary className="cursor-pointer font-medium">Escrow และการคุ้มครอง (จำลอง)</summary>
          {rows([["Escrow", "พักเงินจนผู้ซื้อตรวจรับภายใน 48 ชม."], ["ของปลอม", "คืนเงิน 100% และแบนผู้ขายถาวร"], ["สถานะ", "ยังไม่มีผลผูกพันจริง"]])}
        </details>
        <details className={card}>
          <summary className="cursor-pointer font-medium">จัดส่งและนัดรับ</summary>
          {rows([["ส่งจาก", `${item.district}, ${item.province}`], ...item.shipping.map((s, i) => [`ตัวเลือก ${i + 1}`, s])])}
        </details>
        <details className={card}>
          <summary className="cursor-pointer font-medium">รายงานสินค้าต้องสงสัย</summary>
          <form onSubmit={report} className="mt-2 grid gap-2">
            <textarea name="reason" aria-label="เหตุผลที่รายงาน" required rows={2} className={field} />
            <button type="submit" className={secondary}>ส่งรายงาน</button>
          </form>
        </details>
        {notice && <p role="status" className="border border-gold p-3 text-sm">{notice}</p>}
        {offering && (
          <form onSubmit={offer} className={`${card} grid gap-2`}>
            <label>ราคาที่เสนอ (ขั้นต่ำ {baht(item.minOffer)})<input type="number" name="amount" required className={field} /></label>
            <button type="submit" className={secondary}>ยื่นข้อเสนอ</button>
          </form>
        )}
        <div className="sticky bottom-0 z-10 grid gap-2 border-t border-line bg-white py-3 text-sm">
          <select aria-label="วิธีรับสินค้า" value={shipping} onChange={(e: ChangeEvent<HTMLSelectElement>) => setShipping(e.target.value)} className={field}>{item.shipping.map((s) => <option key={s}>{s}</option>)}</select>
          {item.check && <label><input type="checkbox" checked={center} onChange={() => setCenter(!center)} /> ส่งผ่านศูนย์ตรวจสอบกลางก่อน (จำลอง)</label>}
          {mine ? <p>นี่คือประกาศของคุณ</p> : sold ? <p>สินค้านี้มีคำสั่งซื้อแล้ว</p> : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" className={secondary} disabled={item.minOffer >= item.price} onClick={() => (db.buyer ? setOffering(!offering) : register())}>{item.minOffer >= item.price ? "ไม่รับต่อรอง" : "ต่อรองราคา"}</button>
                <button type="button" className={secondary} onClick={chat}>แชท/นัดรับ</button>
              </div>
              {!db.buyer ? <button type="button" className={primary} onClick={register}>สมัครผู้ซื้อเพื่อสั่งซื้อ</button>
                : needFull && !db.buyer.full ? <button type="button" className={primary} onClick={register}>ยอดสูงหรือนัดรับ: ยืนยันตัวตนเพิ่ม</button>
                : <button type="button" className={primary} onClick={buy}>ซื้อผ่าน Escrow (จำลอง)</button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
