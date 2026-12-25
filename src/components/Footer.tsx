import { dataSource } from "@/lib/repository";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line px-4 py-10 text-center text-xs text-muted">
      <p className="font-display text-lg tracking-[0.3em] text-ink">LUXE MARKET</p>
      <p className="mt-2">Luxury Pre-owned Marketplace</p>
      <p className="mt-1">แหล่งข้อมูล: {dataSource === "supabase" ? "Supabase" : "Mock ในเครื่อง"}</p>
    </footer>
  );
}
