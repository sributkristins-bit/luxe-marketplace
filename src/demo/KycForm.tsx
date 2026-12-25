"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { shrink, type Db } from "./store";
import { card, field, primary, secondary } from "./ui";

const statusText = { pending: "รอแอดมินตรวจ", approved: "ผู้ขายยืนยันแล้ว (ทดลอง)", rejected: "ไม่ผ่าน กรุณาส่งใหม่" };

export function KycForm({ db, update }: { db: Db; update: (next: Db) => void }) {
  const [name, setName] = useState("");
  const [sent, setSent] = useState("");
  const [typed, setTyped] = useState("");
  const [images, setImages] = useState<{ idImage?: string; selfie?: string }>({});
  const [error, setError] = useState("");

  if (db.kyc && db.kyc.status !== "rejected") {
    return (
      <div className={card}>
        <p className="font-display text-2xl">{statusText[db.kyc.status]}</p>
        <p className="mt-2">{db.kyc.name} · บัตรลงท้าย {db.kyc.idLast4} · {db.kyc.bank} ลงท้าย {db.kyc.accountLast4}</p>
      </div>
    );
  }

  const pick = (key: "idImage" | "selfie") => async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const src = await shrink(file, false);
      setImages((old: { idImage?: string; selfie?: string }) => ({ ...old, [key]: src }));
    } catch {
      setError("อ่านรูปไม่ได้ ใช้ JPG หรือ PNG");
    }
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    if (!/^(\d{13}|[A-Z]{1,2}\d{6,8})$/i.test(get("idNumber"))) return setError("เลขบัตรต้องมี 13 หลัก หรือเลขพาสปอร์ตที่ถูกต้อง");
    if (!sent || typed !== sent) return setError("รหัส OTP ไม่ถูกต้อง");
    if (!images.idImage || !images.selfie) return setError("อัปโหลดรูปบัตรและรูปคู่บัตรให้ครบ");
    update({
      ...db,
      kyc: {
        name: name.trim(), idLast4: get("idNumber").slice(-4), phone: get("phone"), bank: get("bank"),
        accountLast4: get("account").slice(-4), contact: get("contact"),
        idImage: images.idImage, selfie: images.selfie, status: "pending",
      },
    });
  };

  return (
    <form onSubmit={submit} className={`${card} grid gap-4 sm:grid-cols-2`}>
      <p className="border border-ink p-3 sm:col-span-2">โหมดทดลอง: <b>ห้ามใช้บัตรประชาชน เลขบัตร หรือบัญชีจริง</b> ใช้ข้อมูลสมมติและรูปอะไรก็ได้</p>
      <label className="sm:col-span-2">ชื่อ-นามสกุลจริง (ตรงกับบัตรและบัญชีธนาคาร)
        <input required minLength={5} value={name} onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)} className={field} />
      </label>
      <label>เลขบัตรประชาชน / พาสปอร์ต<input name="idNumber" required className={field} /></label>
      <label>เบอร์โทรศัพท์<input name="phone" required inputMode="numeric" pattern="0[0-9]{8,9}" className={field} /></label>
      <div className="sm:col-span-2">
        <button type="button" className={secondary} onClick={() => setSent(String(Math.floor(100000 + Math.random() * 900000)))}>รับรหัส OTP</button>
        {sent && <p role="status" className="mt-2">OTP จำลอง (ไม่มี SMS จริง): <b>{sent}</b></p>}
        <input aria-label="รหัส OTP" inputMode="numeric" maxLength={6} placeholder="กรอกรหัส OTP" value={typed}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setTyped(e.target.value)} className={field} />
      </div>
      <label>รูปบัตร (ขีดคร่อม “ใช้สำหรับยืนยันตัวตนกับแพลตฟอร์มเท่านั้น”)
        <input type="file" accept="image/*" onChange={pick("idImage")} className={field} />
      </label>
      <label>รูปถ่ายคู่บัตร พร้อมกระดาษเขียน MAISON และวันที่วันนี้
        <input type="file" accept="image/*" onChange={pick("selfie")} className={field} />
      </label>
      <label>ธนาคาร<input name="bank" required className={field} /></label>
      <label>เลขบัญชี<input name="account" required inputMode="numeric" pattern="[0-9]{10,15}" className={field} /></label>
      <label className="sm:col-span-2">ชื่อบัญชี (ล็อกตามชื่อ KYC)<input readOnly value={name} className={`${field} text-muted`} /></label>
      <label className="sm:col-span-2">Line ID หรือลิงก์ Facebook / Instagram สาธารณะ<input name="contact" required className={field} /></label>
      <label className="sm:col-span-2"><input type="checkbox" required /> ยินยอมนโยบายคุ้มครองข้อมูลส่วนบุคคล (PDPA ฉบับร่าง)</label>
      <label className="sm:col-span-2"><input type="checkbox" required /> ตกลงไม่ขายของปลอม</label>
      {error && <p role="alert" className="border border-ink p-3 sm:col-span-2">{error}</p>}
      <button type="submit" className={`${primary} sm:col-span-2`}>ส่งตรวจสอบ</button>
    </form>
  );
}
