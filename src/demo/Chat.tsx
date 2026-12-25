"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { shrink, uid, when, type Db, type Listing, type Message } from "./store";
import { field, primary } from "./ui";

export function Chat({ db, item, update }: { db: Db; item: Listing; update: (next: Db) => boolean }) {
  const [from, setFrom] = useState<"buyer" | "seller">("buyer");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const thread = db.messages.filter((m: Message) => m.listingId === item.id);
  const attach = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setImage(await shrink(file, false).catch(() => ""));
  };
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!text.trim() && !image) return;
    if (update({ ...db, messages: [...db.messages, { id: uid(), listingId: item.id, from, text: text.trim(), image: image || undefined, at: Date.now() }] })) {
      setText("");
      setImage("");
      e.currentTarget.reset();
    }
  };
  return (
    <div className="space-y-3 text-sm">
      <p className="text-muted">แชทจำลองในเครื่องเดียว สลับบทบาทได้ แชทระหว่างผู้ใช้จริงอยู่ที่เมนู “แชท” ของเว็บหลัก</p>
      <ol className="max-h-[45dvh] space-y-2 overflow-y-auto border border-line bg-white p-3">
        {thread.length === 0 && <li className="text-center text-muted">เริ่มพูดคุยหรือแนบรูปหลักฐานได้เลย</li>}
        {thread.map((m: Message) => (
          <li key={m.id} className={m.from === "buyer" ? "text-right" : "text-left"}>
            <div className={`inline-block max-w-[80%] px-3 py-2 text-left ${m.from === "buyer" ? "bg-ink text-ivory" : "bg-offwhite"}`}>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              {m.image && <img src={m.image} alt="รูปหลักฐาน" className="mt-1 max-h-48" />}
              <p className="text-[10px] opacity-70">{m.from === "buyer" ? "ผู้ซื้อ" : "ผู้ขาย"} · {when(m.at)}</p>
            </div>
          </li>
        ))}
      </ol>
      <form onSubmit={send} className="grid gap-2">
        <label>ส่งในฐานะ
          <select value={from} onChange={(e: ChangeEvent<HTMLSelectElement>) => setFrom(e.target.value === "seller" ? "seller" : "buyer")} className={field}>
            <option value="buyer">ผู้ซื้อ</option><option value="seller">ผู้ขาย (จำลอง)</option>
          </select>
        </label>
        <textarea aria-label="ข้อความ" rows={2} maxLength={500} value={text} onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setText(e.target.value)} className={field} />
        <label>แนบรูป<input type="file" accept="image/*" onChange={attach} className={field} /></label>
        <button type="submit" className={primary}>ส่งข้อความ</button>
      </form>
    </div>
  );
}
