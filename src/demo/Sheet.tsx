"use client";

// หน้าต่างซ้อน: drawer เลื่อนจากขวา หรือ modal กลางจอ (กด Esc ปิดได้)
import { useEffect, useRef, type ReactNode } from "react";

export function Sheet({ title, kind, onClose, children }: { title: string; kind: "drawer" | "modal" | "bottom"; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);
  return (
    <dialog ref={ref} onClose={onClose} aria-label={title} className={`sheet sheet-${kind}`}>
      <div className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-white px-4 py-3">
        <h2 className="font-display text-2xl">{title}</h2>
        <button type="button" onClick={onClose} className="cursor-pointer px-3 text-sm underline">ปิด</button>
      </div>
      <div className="p-4">{children}</div>
    </dialog>
  );
}
