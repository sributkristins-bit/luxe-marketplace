"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { BrandSelect } from "@/components/BrandSelect";
import { baht, feeTier, grades, log, myScore, shrink, slotsFor, uid, type Category, type Db, type Listing, type View } from "./store";
import { card, field, primary, secondary } from "./ui";

const stepNames = ["ข้อมูลสินค้า", "ภาพบังคับ", "ราคาและการส่ง"];
const DRAFT = "maison-draft-v1";
const blank = {
  category: "bags" as Category, brand: "", title: "", grade: "Very Good", year: "", serial: "", size: "", sizeUnit: "EU", defects: "",
  price: "", offers: true, floor: "85", province: "", district: "", courier: false, fee: "100", messenger: false, meetup: false, station: "", time: "", check: true,
  photos: {} as Record<number, string>, extra: [] as string[], noAccessory: false, nameCard: false,
};
type Draft = typeof blank;

export function SellForm({ db, update, done, verify }: { db: Db; update: (next: Db) => boolean; done: () => void; verify: () => void }) {
  const [v, setV] = useState<Draft>(blank);
  const [loaded, setLoaded] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");

  // กู้ Draft แล้วบันทึกอัตโนมัติทุกครั้งที่แก้
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT);
      if (raw) setV({ ...blank, ...(JSON.parse(raw) as Draft) });
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(DRAFT, JSON.stringify(v));
      setSaved("บันทึก Draft แล้ว");
    } catch {
      setSaved("พื้นที่เต็ม บันทึก Draft ไม่ได้");
    }
  }, [v, loaded]);

  if (db.kyc?.status !== "approved") {
    return (
      <div className={card}>
        <p>ต้องยืนยันตัวตนผู้ขายและได้รับอนุมัติก่อนลงขาย</p>
        <button type="button" className={`${primary} mt-3`} onClick={verify}>ไปยืนยันตัวตน</button>
      </div>
    );
  }
  const seller = db.kyc.name;
  if (db.banned.includes(seller)) return <p className={card}>บัญชีนี้ถูกแบนถาวร</p>;

  const set = (change: Partial<Draft>) => setV((old: Draft) => ({ ...old, ...change }));
  const slots = slotsFor[v.category];
  const last = slots.length - 1;
  const price = Math.max(0, Math.trunc(Number(v.price)) || 0);
  const plan = feeTier(myScore(db));
  const fee = Math.round(price * plan.rate);
  const missing = [
    [!v.brand.trim() && "แบรนด์", !v.title.trim() && "ชื่อรุ่น", !v.year.trim() && "ปีที่ผลิต", !v.serial.trim() && "Serial", !v.defects.trim() && "ตำหนิ", v.category === "shoes" && !v.size.trim() && "ไซส์"],
    [...slots.map((s, i) => !(v.photos[i] || (i === last && v.noAccessory)) && `รูปที่ ${i + 1}`), !v.nameCard && "ยืนยันป้ายชื่อและวันที่"],
    [price < 1 && "ราคา", v.offers && !(Number(v.floor) >= 50 && Number(v.floor) < 100) && "เพดานต่อรอง 50-99%", !v.province.trim() && "จังหวัด", !v.district.trim() && "เขต",
      !(v.courier || v.messenger || v.meetup) && "วิธีจัดส่ง", v.courier && v.fee === "" && "ค่าส่ง", v.meetup && !(v.station.trim() && v.time.trim()) && "จุดและเวลานัดรับ"],
  ].map((list) => list.filter(Boolean) as string[]);
  const ready = missing.every((list) => list.length === 0);

  const pick = (index: number) => async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []) as File[];
    if (!files.length) return;
    try {
      const out = await Promise.all(files.slice(0, 4).map((f: File) => shrink(f)));
      setV((old: Draft) => (index < 0 ? { ...old, extra: out } : { ...old, photos: { ...old.photos, [index]: out[0] } }));
      setError("");
    } catch {
      setError("อ่านรูปไม่ได้ ใช้ JPG หรือ PNG");
    }
  };

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!ready) return;
    const item: Listing = {
      id: uid(), category: v.category, brand: v.brand.trim(), title: v.title.trim(), price, minOffer: v.offers ? Math.round((price * Number(v.floor)) / 100) : price,
      size: v.category === "shoes" ? `${v.sizeUnit} ${v.size.trim()}` : undefined, grade: v.grade, year: v.year, serial: v.serial, defects: v.defects,
      province: v.province, district: v.district, fullSet: !v.noAccessory, check: v.check, seller, status: "pending",
      shipping: [v.courier ? `ขนส่งเอกชน ค่าส่ง ${baht(Number(v.fee))}` : "", v.messenger ? "แมสเซนเจอร์ภายในวัน" : "", v.meetup ? `นัดรับ: ${v.station} ${v.time}` : ""].filter(Boolean),
      photos: [
        ...slots.flatMap((s, i) => (v.photos[i] && !(i === last && v.noAccessory) ? [{ label: s.label, view: s.view, src: v.photos[i] }] : [])),
        ...v.extra.map((src: string) => ({ label: "ตำหนิเพิ่มเติม", view: "detail" as View, src })),
      ],
      provenance: [{ at: Date.now(), event: "ลงประกาศขาย" }],
    };
    if (!update(log({ ...db, listings: [item, ...db.listings] }, `ลงประกาศ ${item.brand} รออนุมัติ`))) return setError("พื้นที่เต็ม กด Reset Seed ในแอดมินแล้วลองใหม่");
    try { window.localStorage.removeItem(DRAFT); } catch {}
    done();
  };

  const input = (key: "title" | "year" | "serial" | "size" | "province" | "district" | "station" | "time" | "price" | "floor" | "fee", label: string, type = "text") => (
    <label>{label}<input name={key} type={type} value={v[key]} onChange={(e: ChangeEvent<HTMLInputElement>) => set({ [key]: e.target.value })} className={field} /></label>
  );
  const check = (key: "offers" | "courier" | "messenger" | "meetup" | "check" | "nameCard" | "noAccessory", label: string) => (
    <label className="block"><input type="checkbox" checked={v[key]} onChange={() => set({ [key]: !v[key] })} /> {label}</label>
  );

  return (
    <form onSubmit={submit} className="grid gap-4 text-sm">
      <ol className="flex flex-wrap gap-3">
        {stepNames.map((n, i) => <li key={n} aria-current={i === step} className={i === step ? "font-medium underline underline-offset-8" : "text-muted"}>{i + 1}. {n}</li>)}
      </ol>
      <p className="text-xs text-muted">{saved}</p>
      {step === 0 && (
        <>
          <label>หมวด
            <select value={v.category} onChange={(e: ChangeEvent<HTMLSelectElement>) => set({ category: e.target.value as Category, photos: {}, noAccessory: false, nameCard: false })} className={field}>
              <option value="bags">กระเป๋า</option><option value="shoes">รองเท้า</option>
            </select>
          </label>
          <div>แบรนด์<BrandSelect key={loaded ? "ready" : "loading"} defaultValue={v.brand} className={field} onValue={(brand: string) => set({ brand })} /></div>
          {input("title", "ชื่อรุ่น / สินค้า")}
          <label>สภาพ<select value={v.grade} onChange={(e: ChangeEvent<HTMLSelectElement>) => set({ grade: e.target.value })} className={field}>{grades.map((g) => <option key={g}>{g}</option>)}</select></label>
          {v.category === "shoes" && (
            <div className="grid grid-cols-2 gap-2">
              <label>หน่วยไซส์<select value={v.sizeUnit} onChange={(e: ChangeEvent<HTMLSelectElement>) => set({ sizeUnit: e.target.value })} className={field}>{["EU", "UK", "US", "cm"].map((u) => <option key={u}>{u}</option>)}</select></label>
              {input("size", "ไซส์")}
            </div>
          )}
          {input("year", "ปีที่ผลิต (หรือ ไม่ทราบ)")}
          {input("serial", "Date Code / Serial / Microchip")}
          <label>ตำหนิทุกจุดตามจริง<textarea name="defects" rows={3} value={v.defects} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => set({ defects: e.target.value })} className={field} /></label>
        </>
      )}
      {step === 1 && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {slots.map((slot, i) => {
              const skip = i === last && v.noAccessory;
              return (
                <div key={`${v.category}-${i}`} data-slot className={card}>
                  <p>{v.photos[i] || skip ? <span className="text-verified">✓</span> : "○"} {i + 1}. {slot.label}</p>
                  <input type="file" accept="image/*" disabled={skip} onChange={pick(i)} aria-label={slot.label} className="mt-2 w-full text-xs" />
                  {v.photos[i] && !skip && <img src={v.photos[i]} alt={slot.label} className="mt-2 h-24 object-contain" />}
                  {i === last && check("noAccessory", "ไม่มีอุปกรณ์")}
                </div>
              );
            })}
          </div>
          <label className={card}>รูปตำหนิเพิ่มเติม (ไม่บังคับ สูงสุด 4) {v.extra.length > 0 && `· มีแล้ว ${v.extra.length}`}<input type="file" accept="image/*" multiple onChange={pick(-1)} className="mt-2 w-full text-xs" /></label>
          {check("nameCard", `รูปที่ 1 มีกระดาษเขียนชื่อ “${seller}” และวันที่วันนี้`)}
        </>
      )}
      {step === 2 && (
        <>
          {input("price", "ราคาขาย (บาท)", "number")}
          {check("offers", "เปิดรับต่อรองราคา (Make Offer)")}
          {v.offers && input("floor", "รับข้อเสนอต่ำสุดกี่ % ของราคา", "number")}
          <dl className={card}>
            <div className="flex justify-between"><dt>ค่าบริการ {plan.name} {Math.round(plan.rate * 100)}%</dt><dd>-{baht(fee)}</dd></div>
            <div className="flex justify-between font-medium"><dt>คุณได้รับสุทธิ</dt><dd>{baht(price - fee)}</dd></div>
          </dl>
          {input("province", "จังหวัดต้นทาง")}
          {input("district", "เขต / อำเภอ")}
          {check("courier", "ขนส่งเอกชน (Kerry / Flash / J&T / EMS)")}
          {v.courier && input("fee", "ค่าส่ง (บาท)", "number")}
          {check("messenger", "แมสเซนเจอร์ภายในวัน")}
          {check("meetup", "นัดรับ BTS / MRT / ห้าง")}
          {v.meetup && <>{input("station", "จุดนัดรับ")}{input("time", "ช่วงเวลาที่สะดวก")}</>}
          {check("check", "ให้เลือกส่งผ่านศูนย์ตรวจสอบกลางได้")}
        </>
      )}
      {missing[step].length > 0 && <p className="text-warning">ยังขาด: {missing[step].join(", ")}</p>}
      {error && <p role="alert" className="border border-alert p-3 text-alert">{error}</p>}
      <div className="flex flex-wrap gap-3">
        {step > 0 && <button key="back" type="button" className={secondary} onClick={() => setStep(step - 1)}>ย้อนกลับ</button>}
        {step < 2 ? (
          <button key="next" type="button" className={primary} disabled={missing[step].length > 0} onClick={() => setStep(step + 1)}>ถัดไป</button>
        ) : (
          <button key="send" type="submit" className={primary} disabled={!ready}>ลงประกาศขาย</button>
        )}
        <button key="clear" type="button" className="cursor-pointer text-sm underline" onClick={() => { setV(blank); setStep(0); }}>ล้าง Draft</button>
      </div>
    </form>
  );
}
