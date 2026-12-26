"use client";

import { useState } from "react";

export function ProductGallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeImage = images[activeIndex];

  if (!activeImage) return null;

  return (
    <section className="min-w-0">
      <div className="relative aspect-[4/5] overflow-hidden bg-offwhite p-4 sm:p-8 md:p-10">
        <img
          src={activeImage}
          alt={`${title} — ภาพมุมที่ ${activeIndex + 1}`}
          className="h-full w-full object-contain"
          fetchPriority="high"
        />
        <span className="absolute bottom-4 right-4 bg-white/90 px-3 py-1 text-[10px] tracking-[0.18em] text-charcoal">
          {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </span>
      </div>

      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3" aria-label="เลือกรูปสินค้า">
          {images.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`ดูภาพมุมที่ ${index + 1}`}
              aria-pressed={activeIndex === index}
              className={`aspect-square overflow-hidden border bg-offwhite p-1 transition-colors sm:p-2 ${activeIndex === index ? "border-ink" : "border-line hover:border-muted"}`}
            >
              <img
                src={url}
                alt={`ภาพสินค้า ${index + 1}`}
                className="h-full w-full object-contain"
                loading="lazy"
              />
            </button>
          ))}
        </div>
      )}
      {images.length > 1 && (
        <p className="mt-2 text-[10px] tracking-wide text-muted">
          เลือกภาพเพื่อดูสินค้าในมุมต่าง ๆ
        </p>
      )}
    </section>
  );
}
