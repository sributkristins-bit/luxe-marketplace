import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Sans_Thai, Noto_Serif_Thai } from "next/font/google";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SiteVisitTracker } from "@/components/SiteVisitTracker";
import { WishlistProvider } from "@/components/WishlistProvider";
import { createAuthClient } from "@/lib/auth";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-cormorant" });
const serifThai = Noto_Serif_Thai({ subsets: ["thai"], weight: ["400", "500"], variable: "--font-serif-thai" });
const sansThai = Noto_Sans_Thai({ subsets: ["thai", "latin"], weight: ["400", "500"], variable: "--font-sans-thai" });

export const metadata: Metadata = {
  title: "LUXE MARKET | Luxury Pre-owned Marketplace",
  description: "ตลาดซื้อขายสินค้าแบรนด์เนมมือสองสำหรับประเทศไทย",
  robots: { index: false, follow: false }, // กันไม่ให้ Google เก็บข้อมูลตัวอย่าง
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const authClient = await createAuthClient();
  const { data: auth } = authClient ? await authClient.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub;
  let initialWishlistIds: string[] = [];
  if (authClient && typeof userId === "string") {
    const { data } = await authClient.from("wishlist_items").select("product_id").eq("user_id", userId);
    initialWishlistIds = (data ?? []).map((row) => row.product_id);
  }

  return (
    <html lang="th" className={`${cormorant.variable} ${serifThai.variable} ${sansThai.variable}`}>
      <body className="font-sans antialiased">
        <WishlistProvider initialIds={initialWishlistIds}>
          <SiteVisitTracker />
          <Header />
          <main>{children}</main>
          <Footer />
        </WishlistProvider>
      </body>
    </html>
  );
}
