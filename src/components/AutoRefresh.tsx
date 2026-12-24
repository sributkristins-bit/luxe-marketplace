"use client";

// ดึงข้อความใหม่ทุก 5 วินาที เฉพาะตอนที่เปิดแท็บนี้อยู่ (ข้อความที่พิมพ์ค้างไว้ไม่หาย)
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
