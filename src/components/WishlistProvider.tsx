"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toggleWishlist } from "@/app/wishlist/actions";

type WishlistContextValue = {
  isSaved: (productId: string) => boolean;
  toggle: (productId: string) => Promise<void>;
  busyId: string | null;
};

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ initialIds, children }: { initialIds: string[]; children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(initialIds);
  const [busyId, setBusyId] = useState<string | null>(null);
  const router = useRouter();

  const isSaved = useCallback((productId: string) => ids.includes(productId), [ids]);
  const toggle = useCallback(async (productId: string) => {
    if (busyId) return;
    setBusyId(productId);
    try {
      const result = await toggleWishlist(productId);
      if (result.reason === "login" || result.reason === "config") {
        router.push("/login?message=wishlist_login");
        return;
      }
      if (!result.ok) return;
      setIds((current) => result.saved
        ? (current.includes(productId) ? current : [...current, productId])
        : current.filter((id) => id !== productId));
      router.refresh();
    } finally {
      setBusyId(null);
    }
  }, [busyId, router]);

  const value = useMemo(() => ({ isSaved, toggle, busyId }), [isSaved, toggle, busyId]);
  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const value = useContext(WishlistContext);
  if (!value) throw new Error("useWishlist must be used within WishlistProvider");
  return value;
}
