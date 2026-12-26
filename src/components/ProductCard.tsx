"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { WishlistButton } from "@/components/WishlistButton";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import type { ProductWithSeller } from "@/types";

export function ProductCard({ product }: { product: ProductWithSeller }) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const [imageQuality, setImageQuality] = useState<"unknown" | "clear" | "basic" | "failed">("unknown");
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const quickViewButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!quickViewOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setQuickViewOpen(false);
      }
      if (event.key !== "Tab") return;
      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      ) ?? []).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      if (quickViewButtonRef.current?.isConnected) quickViewButtonRef.current.focus();
    };
  }, [quickViewOpen]);

  function trackClick() {
    try {
      const key = "luxe-market-visitor-session";
      let visitorId = sessionStorage.getItem(key);
      if (!visitorId) { visitorId = crypto.randomUUID(); sessionStorage.setItem(key, visitorId); }
      const dedupeKey = `luxe-market-click:${product.id}:${new Date().toISOString().slice(0, 10)}`;
      if (sessionStorage.getItem(dedupeKey)) return;
      sessionStorage.setItem(dedupeKey, "1");
      void fetch("/api/analytics/product-view", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, visitorId, eventType: "click" }),
        keepalive: true,
      }).catch(() => sessionStorage.removeItem(dedupeKey));
    } catch { /* analytics must never block navigation */ }
  }

  function handlePointerMove(event: React.MouseEvent<HTMLDivElement>) {
    if (imageQuality !== "clear" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    setTilt({ x: y * -3, y: x * 3 });
  }

  function resetTilt() {
    setTilt({ x: 0, y: 0 });
  }

  const tiltStyle = imageQuality === "clear"
    ? { transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }
    : undefined;

  return (
    <>
      <article className="group min-w-0">
        <div
          className="relative aspect-[4/5] overflow-hidden border border-black/10 bg-[#f0efe9] p-4 transition-colors duration-300 group-hover:border-black sm:p-6"
          onMouseMove={handlePointerMove}
          onMouseLeave={resetTilt}
        >
          <Link href={`/products/${product.id}`} onClick={trackClick} aria-label={`ดูรายละเอียด ${product.brand} ${product.title}`} className="absolute inset-0 z-0" />
          <div className="pointer-events-none relative z-[1] flex h-full w-full items-center justify-center" style={tiltStyle}>
            {product.imageUrl && imageQuality !== "failed" ? (
              <img
                src={product.imageUrl}
                alt={product.title}
                loading="lazy"
                onLoad={(event) => {
                  const image = event.currentTarget;
                  setImageQuality(Math.max(image.naturalWidth, image.naturalHeight) >= 900 ? "clear" : "basic");
                }}
                onError={() => setImageQuality("failed")}
                className={imageQuality === "clear" ? "h-full w-full object-contain transition-transform duration-300 ease-out" : "max-h-full max-w-full object-contain transition-transform duration-300 ease-out"}
              />
            ) : (
              <ProductArt category={product.category} label={product.title} />
            )}
          </div>
          <span className="pointer-events-none absolute left-3 top-3 z-[2] bg-[#d6ff3f] px-2 py-1 text-[9px] font-black tracking-wider text-black">{product.sellerId === "demo-luxe-market-2026" ? "DEMO / ตัวอย่าง" : "PRE-LOVED"}</span>
          <WishlistButton productId={product.id} />
          {product.availability && product.availability !== "available" && <span className="pointer-events-none absolute bottom-3 left-3 z-[2] bg-black px-3 py-1 text-[10px] font-bold text-white">{availabilityLabel[product.availability]}</span>}
          <button
            ref={quickViewButtonRef}
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="absolute bottom-3 right-3 z-[3] min-h-9 bg-white px-3 py-2 text-[10px] font-bold tracking-wider text-black shadow-sm transition hover:bg-[#d6ff3f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            aria-label={`ดูสินค้า ${product.title} แบบย่อ`}
          >
            QUICK VIEW ↗
          </button>
        </div>
        <Link href={`/products/${product.id}`} onClick={trackClick} className="block">
          <div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-black uppercase tracking-[0.12em]">{product.brand}</p><p className="mt-1 line-clamp-2 text-xs text-muted">{product.title}</p></div><p className="shrink-0 text-sm font-black">{formatThb(product.priceThb)}</p></div>
          <p className="mt-2 text-[10px] text-muted">{conditionLabel[product.condition]} · {product.seller.displayName}{product.seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : ""}</p>
        </Link>
      </article>

      {quickViewOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-3 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setQuickViewOpen(false); }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`quick-view-title-${product.id}`}
            className="relative grid max-h-[92dvh] w-full max-w-3xl overflow-y-auto bg-white shadow-2xl sm:grid-cols-2"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setQuickViewOpen(false)}
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-white text-xl text-black shadow-sm"
              aria-label="ปิดหน้าต่าง"
            >
              ×
            </button>
            <div className="flex aspect-[4/5] max-h-[58dvh] items-center justify-center bg-[#f0efe9] p-6 sm:max-h-none sm:min-h-[420px] sm:p-8">
              {product.imageUrl && imageQuality !== "failed" ? (
                <img src={product.imageUrl} alt={product.title} className="max-h-full max-w-full object-contain" />
              ) : (
                <ProductArt category={product.category} label={product.title} />
              )}
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-8">
              <p className="text-[10px] font-bold tracking-[0.2em] text-[#71851f]">LUXE MARKET / QUICK VIEW</p>
              <h2 id={`quick-view-title-${product.id}`} className="mt-4 text-2xl font-black leading-tight">{product.brand}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{product.title}</p>
              <p className="mt-5 text-xl font-black">{formatThb(product.priceThb)}</p>
              <dl className="mt-6 divide-y divide-black/10 border-y border-black/10 text-xs">
                <div className="flex justify-between gap-3 py-3"><dt className="text-muted">สภาพสินค้า</dt><dd>{conditionLabel[product.condition]}</dd></div>
                <div className="flex justify-between gap-3 py-3"><dt className="text-muted">สถานะ</dt><dd>{availabilityLabel[product.availability ?? "available"]}</dd></div>
                <div className="flex justify-between gap-3 py-3"><dt className="text-muted">ผู้ขาย</dt><dd className="text-right">{product.seller.displayName}</dd></div>
              </dl>
              <Link
                href={`/products/${product.id}`}
                onClick={() => { trackClick(); setQuickViewOpen(false); }}
                className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 bg-black px-5 py-4 text-xs font-bold tracking-wider text-white transition hover:bg-[#d6ff3f] hover:text-black"
              >
                VIEW PRODUCT DETAILS ↗
              </Link>
              <p className="mt-3 text-[10px] leading-5 text-muted">ภาพที่แสดงเป็นภาพจากผู้ขาย โปรดดูภาพรายละเอียดและตำหนิในหน้าสินค้าก่อนตัดสินใจ</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
