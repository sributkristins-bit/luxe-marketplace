"use client";

import Link from "next/link";
import { ProductArt } from "@/components/ProductArt";
import { availabilityLabel, conditionLabel, formatThb } from "@/lib/format";
import type { ProductWithSeller } from "@/types";

export function ProductCard({ product }: { product: ProductWithSeller }) {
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

  return (
    <Link href={`/products/${product.id}`} onClick={trackClick} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden border border-black/10 bg-[#f0efe9] p-5 transition duration-300 group-hover:border-black group-hover:bg-[#e7e8dc] sm:p-7">
        {product.imageUrl ? <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <ProductArt category={product.category} label={product.title} />}
        <span className="absolute left-3 top-3 bg-[#d6ff3f] px-2 py-1 text-[9px] font-black tracking-wider text-black">PRE-LOVED</span>
        {product.availability && product.availability !== "available" && <span className="absolute bottom-3 left-3 bg-black px-3 py-1 text-[10px] font-bold text-white">{availabilityLabel[product.availability]}</span>}
        <span aria-hidden="true" className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg text-black opacity-0 transition group-hover:opacity-100">↗</span>
      </div>
      <div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><p className="truncate text-xs font-black uppercase tracking-[0.12em]">{product.brand}</p><p className="mt-1 line-clamp-2 text-xs text-muted">{product.title}</p></div><p className="shrink-0 text-sm font-black">{formatThb(product.priceThb)}</p></div>
      <p className="mt-2 text-[10px] text-muted">{conditionLabel[product.condition]} · {product.seller.displayName}{product.seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : ""}</p>
    </Link>
  );
}
