"use client";

// เวที 3D จากรูปถ่าย: ฉากหลัง เงา สินค้า และป้าย วางคนละความลึก
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Photo, View } from "./store";

const names: Record<View, string> = { front: "หน้า", side: "ข้าง", back: "หลัง", detail: "รายละเอียด" };

/** ตัดพื้นหลังสีเรียบ โดยไล่จากขอบรูปเข้ามา */
function cutout(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const w = (canvas.width = img.width);
      const h = (canvas.height = img.height);
      const g = canvas.getContext("2d");
      if (!g) return resolve(src);
      g.drawImage(img, 0, 0);
      const data = g.getImageData(0, 0, w, h);
      const px = data.data;
      const bg = [px[0], px[1], px[2]];
      const seen = new Uint8Array(w * h);
      const stack: number[] = [];
      for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
      while (stack.length) {
        const i = stack.pop() as number;
        if (seen[i]) continue;
        seen[i] = 1;
        const o = i * 4;
        if (Math.abs(px[o] - bg[0]) + Math.abs(px[o + 1] - bg[1]) + Math.abs(px[o + 2] - bg[2]) > 60) continue;
        px[o + 3] = 0;
        if (i % w > 0) stack.push(i - 1);
        if (i % w < w - 1) stack.push(i + 1);
        if (i >= w) stack.push(i - w);
        if (i < w * (h - 1)) stack.push(i + w);
      }
      g.putImageData(data, 0, 0);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export function Stage({ photos, title, tag }: { photos: Photo[]; title: string; tag: string }) {
  const scene = useRef<HTMLDivElement>(null);
  const drag = useRef({ x: 0, y: 0, down: false });
  const target = useRef({ yaw: 0, pitch: 0, scroll: 0 });
  const [view, setView] = useState<View>("front");
  const [cut, setCut] = useState(false);
  const [cutSrc, setCutSrc] = useState("");

  const photo = photos.find((p) => p.view === view) ?? photos[0];
  const src = photo?.src ?? "";

  useEffect(() => {
    let live = true;
    setCutSrc("");
    if (cut && src.startsWith("data:image/jpeg")) cutout(src).then((out) => { if (live) setCutSrc(out); });
    return () => { live = false; };
  }, [cut, src]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const now = { x: 0, y: 0 };
    let frame = 0;
    const onScroll = (e: Event) => {
      const el = e.target;
      const top = el instanceof HTMLElement ? el.scrollTop : window.scrollY;
      target.current.scroll = Math.max(-14, Math.min(14, top / 25));
    };
    const tick = () => {
      // lerp: เคลื่อนเข้าหาเป้าหมายทีละ 10% ให้รู้สึกหน่วงนุ่ม
      const t = target.current;
      const offset = ((((t.yaw + 45) % 90) + 90) % 90) - 45;
      now.y += (offset * 0.7 + t.scroll - now.y) * 0.1;
      now.x += (t.pitch - t.scroll / 3 - now.x) * 0.1;
      if (scene.current) scene.current.style.transform = `rotateX(${now.x}deg) rotateY(${now.y}deg) translate3d(0, ${-t.scroll / 2}px, 0)`;
      frame = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", onScroll, true);
    frame = requestAnimationFrame(tick);
    return () => { window.removeEventListener("scroll", onScroll, true); cancelAnimationFrame(frame); };
  }, []);

  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current.down) return;
    const t = target.current;
    t.yaw += (e.clientX - drag.current.x) * 0.6;
    t.pitch = Math.max(-18, Math.min(18, t.pitch - (e.clientY - drag.current.y) * 0.2));
    drag.current.x = e.clientX;
    drag.current.y = e.clientY;
    const angle = ((t.yaw % 360) + 360) % 360;
    setView(angle < 45 || angle >= 315 ? "front" : angle >= 135 && angle < 225 ? "back" : "side");
  };
  const pick = (next: View) => {
    target.current.yaw = next === "side" ? 90 : next === "back" ? 180 : 0;
    target.current.pitch = 0;
    setView(next);
  };

  return (
    <div>
      <div className="stage" role="img" aria-label={`${title} มุม${names[view]}`}
        onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => { drag.current = { x: e.clientX, y: e.clientY, down: true }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={move}
        onPointerUp={() => { drag.current.down = false; }}
        onPointerCancel={() => { drag.current.down = false; }}>
        <div ref={scene} className="stage-scene">
          <div className="stage-bg" />
          <div className="stage-shadow" />
          {src && <img src={cutSrc || src} alt="" draggable={false} className="stage-item" />}
          <p className="stage-tag">{tag}</p>
        </div>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-2 text-xs">
        {(Object.keys(names) as View[]).filter((v) => photos.some((p) => p.view === v)).map((v) => (
          <button key={v} type="button" aria-pressed={view === v} onClick={() => pick(v)} className={`cursor-pointer border px-3 py-1 ${view === v ? "border-ink bg-ink text-ivory" : "border-line"}`}>{names[v]}</button>
        ))}
        <button type="button" onClick={() => { pick("front"); setCut(false); }} className="cursor-pointer border border-line px-3 py-1">รีเซ็ตมุมมอง</button>
        {src.startsWith("data:image/jpeg") && (
          <label className="flex items-center gap-1"><input type="checkbox" checked={cut} onChange={() => setCut(!cut)} /> ตัดพื้นหลัง (ได้ผลกับพื้นสีเรียบ)</label>
        )}
      </div>
    </div>
  );
}
