"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Db } from "./store";
import { card, field, primary, secondary } from "./ui";

export function BuyerForm({ db, update }: { db: Db; update: (next: Db) => void }) {
  const [name, setName] = useState("");
  const [sent, setSent] = useState("");
  const [typed, setTyped] = useState("");
  const [error, setError] = useState("");
  const buyer = db.buyer;

  if (buyer) {
    return (
      <div className={card}>
        <p className="font-display text-2xl">{buyer.name}</p>
        <p>{buyer.channel}: {buyer.contact}</p>
        <p className="mt-2">{buyer.full ? "ยืนยันตัวตนเต็มรูปแบบแล้ว (ทดลอง)" : buyer.fullStatus === "pending" ? "KYC เต็มรูปแบบรอแอดมินตรวจ" : "ยืนยันระดับพื้นฐาน (ยอดสูงหรือนัดรับต้องยกระดับ)"}</p>
        {!buyer.full && buyer.fullStatus !== "pending" && (
          <form className="mt-3 grid gap-3" onSubmit={(e: FormEvent<HTMLFormElement>) => { e.preventDefault(); update({ ...db, buyer: { ...buyer, fullStatus: "pending" } }); }}>
            <label>รูปบัตร (ใช้รูปสมมติเท่านั้น)<input type="file" accept="image/*" required className={field} /></label>
            <label>รูปถ่ายคู่บัตร (ใช้รูปสมมติเท่านั้น)<input type="file" accept="image/*" required className={field} /></label>
            <button type="submit" className={primary}>ขอยกระดับ KYC</button>
            <p className="text-muted">โหมดทดลองไม่เก็บรูปสองรูปนี้</p>
          </form>
        )}
      </div>
    );
  }

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const contact = String(new FormData(e.currentTarget).get("contact") ?? "").trim();
    const isEmail = /^\S+@\S+\.\S+$/.test(contact);
    if (!isEmail && !/^0\d{8,9}$/.test(contact)) return setError("กรอกอีเมลหรือเบอร์โทรให้ถูกต้อง");
    if (!sent || typed !== sent) return setError("รหัส OTP ไม่ถูกต้อง");
    update({ ...db, buyer: { name: name.trim(), contact, channel: isEmail ? "อีเมล" : "โทรศัพท์", full: false } });
  };

  return (
    <form onSubmit={submit} className={`${card} grid gap-3`}>
      <p className="border border-ink p-3">โหมดทดลอง: ใช้ข้อมูลสมมติเท่านั้น</p>
      <label>ชื่อ-นามสกุลจริง<input required minLength={5} value={name} onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)} className={field} /></label>
      <label>ชื่อบัญชีชำระ / คืนเงิน (ล็อกตามชื่อจริง)<input readOnly value={name} className={`${field} text-muted`} /></label>
      <label>อีเมลหรือเบอร์โทร<input name="contact" required className={field} /></label>
      <button type="button" className={secondary} onClick={() => setSent(String(Math.floor(100000 + Math.random() * 900000)))}>รับรหัส OTP</button>
      {sent && <p role="status">OTP จำลอง: <b data-otp>{sent}</b></p>}
      <input aria-label="รหัส OTP ผู้ซื้อ" placeholder="กรอกรหัส OTP" inputMode="numeric" maxLength={6} value={typed} onChange={(e: ChangeEvent<HTMLInputElement>) => setTyped(e.target.value)} className={field} />
      <label><input type="checkbox" required /> ยินยอม PDPA (ฉบับร่าง)</label>
      {error && <p role="alert" className="border border-ink p-3">{error}</p>}
      <button type="submit" className={primary}>สมัครผู้ซื้อ</button>
    </form>
  );
}
