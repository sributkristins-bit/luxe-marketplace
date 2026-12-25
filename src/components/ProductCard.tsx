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
    <Link href={`/products/${product.id}`} onClick={trackClick} className="reveal group block">
      <div className="zoom relative aspect-[4/5] bg-offwhite p-6 text-charcoal transition-colors group-hover:bg-stone">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.title} className="h-full w-full object-cover" />
        ) : (
          <ProductArt category={product.category} label={product.title} />
        )}
        {product.availability && product.availability !== "available" && (
          <span className="absolute left-3 top-3 bg-ink px-3 py-1 text-xs text-ivory">{availabilityLabel[product.availability]}</span>
        )}
      </div>
      <p className="mt-4 font-display text-xl">{product.brand}</p>
      <p className="text-sm text-charcoal">{product.title}</p>
      <p className="mt-2 text-sm font-medium">{formatThb(product.priceThb)}</p>
      <p className="mt-1 text-xs text-muted">
        {conditionLabel[product.condition]} · {product.seller.displayName}
        {product.seller.isVerified ? " · ยืนยันแล้ว (ตัวอย่าง)" : ""}
      </p>
    </Link>
  );
}
