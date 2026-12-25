"use client";

import { useEffect } from "react";

export function ProductViewTracker({ productId }: { productId: string }) {
  useEffect(() => {
    try {
      const key = "luxe-market-visitor-session";
      let visitorId = sessionStorage.getItem(key);
      if (!visitorId) {
        visitorId = crypto.randomUUID();
        sessionStorage.setItem(key, visitorId);
      }
      const dedupeKey = `luxe-market-view:${productId}:${new Date().toISOString().slice(0, 10)}`;
      if (sessionStorage.getItem(dedupeKey)) return;
      sessionStorage.setItem(dedupeKey, "1");
      void fetch("/api/analytics/product-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, visitorId }),
        keepalive: true,
      }).catch(() => sessionStorage.removeItem(dedupeKey));
    } catch {
      // Storage may be unavailable in private browsing; the page remains usable.
    }
  }, [productId]);

  return null;
}
