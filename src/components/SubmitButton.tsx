"use client";

// กันกดซ้ำระหว่างกำลังส่ง
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function SubmitButton({ children, className }: { children: ReactNode; className: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${className} cursor-pointer disabled:cursor-wait disabled:opacity-50`}>
      {pending ? "กำลังส่ง..." : children}
    </button>
  );
}
