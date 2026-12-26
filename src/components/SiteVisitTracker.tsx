"use client";

import { useEffect } from "react";

export function SiteVisitTracker() {
  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const marker = `luxe-market-site-visit:${today}`;
      if (sessionStorage.getItem(marker)) return;
      sessionStorage.setItem(marker, "1");
      void fetch("/api/analytics/site-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        keepalive: true,
      }).catch(() => sessionStorage.removeItem(marker));
    } catch { /* analytics must not affect site rendering */ }
  }, []);
  return null;
}
