"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AutoRefresh({ intervalMs = 5000 }: { intervalMs?: number }) {
  const router = useRouter();
  const safeInterval = Number.isFinite(intervalMs) ? Math.max(5000, intervalMs) : 5000;

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, safeInterval);
    return () => clearInterval(timer);
  }, [router, safeInterval]);

  return null;
}
