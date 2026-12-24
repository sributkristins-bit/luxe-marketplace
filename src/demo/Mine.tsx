"use client";

import { useState, type ChangeEvent } from "react";
import { baht, changePrice, isMine, log, uid, type Db, type Listing } from "./store";
import { card, field, secondary } from "./ui";

const status = { pending: "รออนุมัติ", approved: "ขึ้นตลาดแล้ว", rejected: "ไม่ผ่าน" };

export function Mine({ db, update, chat }: { db: Db; update: (next: Db) => boolean; chat: (id: string) => void }) {
  const [prices, setPrices] = useState<Record<string, string>>({});
  const mine = db.listings.filter((l: Listing) => isMine(db, l));
  if (!mine.length) return <p className={card}>ยังไม่มีประกาศ</p>;
  // จำลองว่ามีผู้ซื้ออีกคนสั่งซื้อ เพื่อทดลองฝั่งผู้ขาย
  const sell = (l: Listing) => update(log({ ...db, orders: [{ id: uid(), listingId: l.id, title: `${l.brand} · ${l.title}`, price: l.price, shipping: l.shipping[0], viaCenter: false, status: "awaiting_payment", feeRate: 0.07, selling: true, checks: [] }, ...db.orders] }, `จำลองผู้ซื้อสั่ง ${l.brand}`));
  return (
    <div className="space-y-4">
      {mine.map((l: Listing) => (
        <div key={l.id} className={card}>
          <p className="font-display text-xl">{l.brand} · {l.title}</p>
          <p>{baht(l.price)} · {status[l.status]}</p>
          <p className="text-muted">ต้นทาง {l.district}, {l.province}</p>
          <ul className="text-muted">{l.shipping.map((s) => <li key={s}>{s}</li>)}</ul>
          <div className="mt-2 flex gap-2">
            <input type="number" aria-label={`ราคาใหม่ ${l.title}`} placeholder="ราคาใหม่" value={prices[l.id] ?? ""} onChange={(e: ChangeEvent<HTMLInputElement>) => setPrices({ ...prices, [l.id]: e.target.value })} className={field} />
            <button type="button" className={secondary} onClick={() => { update(changePrice(db, l.id, Math.trunc(Number(prices[l.id])))); setPrices({ ...prices, [l.id]: "" }); }}>แก้ราคา</button>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={secondary} onClick={() => chat(l.id)}>แชท</button>
            {l.status === "approved" && !db.orders.some((o) => o.listingId === l.id && o.status !== "refunded") && <button type="button" className={secondary} onClick={() => sell(l)}>จำลองมีผู้ซื้อ</button>}
          </div>
        </div>
      ))}
    </div>
  );
}
