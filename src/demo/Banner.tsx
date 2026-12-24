"use client";

import { useEffect, useState } from "react";
import type { Banner as Slide } from "./store";

export function Banner({ slides }: { slides: Slide[] }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setAt((n: number) => n + 1), 6000);
    return () => clearInterval(timer);
  }, [slides.length]);
  if (!slides.length) return null;
  const index = at % slides.length;
  const slide = slides[index];
  return (
    <div aria-roledescription="carousel" aria-label="แคมเปญ" className="banner flex min-h-56 flex-col justify-end p-6 text-ivory md:min-h-80 md:p-12">
      <div key={slide.id} className="fade-in">
        <p className="font-display text-3xl md:text-5xl">{slide.title}</p>
        <p className="mt-2 text-sm opacity-80">{slide.subtitle}</p>
      </div>
      <div className="mt-4 flex gap-2">
        {slides.map((s: Slide, i: number) => (
          <button key={s.id} type="button" aria-label={`สไลด์ ${i + 1}`} aria-current={i === index} onClick={() => setAt(i)} className="flex w-11 cursor-pointer items-center">
            <span className={`block h-0.5 w-full ${i === index ? "bg-ivory" : "bg-ivory/40"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
