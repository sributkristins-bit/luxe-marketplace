"use client";

import { useWishlist } from "@/components/WishlistProvider";

export function WishlistButton({ productId }: { productId: string }) {
  const { isSaved, toggle, busyId } = useWishlist();
  const saved = isSaved(productId);
  const busy = busyId === productId;
  return (
    <button
      type="button"
      aria-label={saved ? "นำสินค้าออกจากรายการที่บันทึก" : "บันทึกสินค้าที่ชอบ"}
      aria-pressed={saved}
      disabled={busy}
      onClick={() => void toggle(productId)}
      className="absolute right-3 top-3 z-[4] flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-white/95 text-lg shadow-sm transition hover:bg-[#d6ff3f] disabled:opacity-50"
    >
      <span aria-hidden="true">{saved ? "♥" : "♡"}</span>
    </button>
  );
}
