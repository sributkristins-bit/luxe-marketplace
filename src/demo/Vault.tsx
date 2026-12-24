"use client";

import { allBrands } from "@/lib/brands";
import { type ChangeEvent } from "react";
import { baht, type Db, type Listing } from "./store";
import { card, field, secondary } from "./ui";

export function Vault({ db, update, open }: { db: Db; update: (next: Db) => boolean; open: (id: string) => void }) {
  const saved = db.listings.filter((l: Listing) => db.saved.includes(l.id));
  return (
    <div className="space-y-4">
      <h3 className="font-display text-2xl">Price-Drop Alert</h3>
      {db.alerts.length === 0 && <p className={card}>ยังไม่มีการแจ้งเตือน บันทึกสินค้าหรือติดตามแบรนด์ไว้ก่อน</p>}
      {db.alerts.map((a) => (
        <div key={a.id} className={`${card} flex flex-wrap items-center justify-between gap-2`}>
          <button type="button" className="cursor-pointer text-left underline" onClick={() => open(a.listingId)}>{a.text}</button>
          <button type="button" className={secondary} onClick={() => update({ ...db, alerts: db.alerts.filter((x) => x.id !== a.id) })}>รับทราบ</button>
        </div>
      ))}
      <h3 className="font-display text-2xl">ของที่ชอบ</h3>
      {saved.length === 0 && <p className={card}>ยังไม่มีสินค้าที่บันทึก</p>}
      {saved.map((l: Listing) => (
        <div key={l.id} className={`${card} flex items-center gap-3`}>
          <img src={l.photos[0]?.src} alt="" className="h-16 w-16 bg-offwhite object-contain" />
          <button type="button" className="flex-1 cursor-pointer text-left" onClick={() => open(l.id)}>{l.brand} · {l.title}<br />{baht(l.price)}</button>
          <button type="button" aria-label={`เอาออก ${l.title}`} className={secondary} onClick={() => update({ ...db, saved: db.saved.filter((x: string) => x !== l.id) })}>เอาออก</button>
        </div>
      ))}
      <h3 className="font-display text-2xl">แบรนด์ที่ติดตาม</h3>
      <select aria-label="ติดตามแบรนด์" value="" onChange={(e: ChangeEvent<HTMLSelectElement>) => { if (e.target.value) update({ ...db, follows: [...db.follows, e.target.value] }); }} className={field}>
        <option value="">+ เพิ่มแบรนด์</option>
        {allBrands.filter((b) => !db.follows.includes(b)).map((b) => <option key={b}>{b}</option>)}
      </select>
      <div className="flex flex-wrap gap-2">
        {db.follows.map((b: string) => <button key={b} type="button" className={secondary} onClick={() => update({ ...db, follows: db.follows.filter((x: string) => x !== b) })}>{b} ×</button>)}
      </div>
    </div>
  );
}
