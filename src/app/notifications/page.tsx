import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/auth";
import { markAllNotificationsRead, markNotificationRead, openNotification } from "./actions";
import { AutoRefresh } from "@/components/AutoRefresh";

type NotificationRow = {
  id: string; type: string; title: string; body: string; href: string;
  is_read: boolean; created_at: string;
};

const typeLabel: Record<string, string> = {
  new_message: "MESSAGE", transaction_updated: "ORDER UPDATE", product_status: "LISTING",
  new_review: "SELLER REVIEW", saved_search_match: "NEW MATCH",
};

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ message?: string }> }) {
  const { message } = await searchParams;
  const supabase = await createAuthClient();
  const { data: auth } = supabase ? await supabase.auth.getClaims() : { data: null };
  const userId = auth?.claims?.sub as string | undefined;
  if (!supabase || !userId) redirect("/login");

  const { data, error } = await supabase.from("notifications")
    .select("id,type,title,body,href,is_read,created_at")
    .eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("อ่านการแจ้งเตือนไม่สำเร็จ");
  const rows = (data ?? []) as NotificationRow[];
  const unread = rows.filter((row) => !row.is_read).length;

  return (
    <section className="mx-auto w-full max-w-3xl px-3 py-8 sm:px-6 sm:py-12">
      <AutoRefresh intervalMs={30000} />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-[10px] font-black tracking-[0.25em] text-[#71851f]">LUXE MARKET / UPDATES</p><h1 className="mt-2 font-display text-4xl sm:text-5xl">Notifications</h1><p className="mt-2 text-sm text-muted">{unread} รายการที่ยังไม่ได้อ่าน</p></div>
        {unread > 0 && <form action={markAllNotificationsRead}><button className="min-h-11 border border-black px-4 py-2 text-xs font-bold">MARK ALL READ</button></form>}
      </div>
      {message === "failed" && <p role="status" className="mt-4 border border-line p-3 text-sm">อัปเดตการแจ้งเตือนไม่สำเร็จ กรุณาลองใหม่</p>}
      <div className="mt-8 divide-y divide-line border-y border-line">
        {rows.map((row) => {
          return (
            <article key={row.id} className={`flex gap-3 py-5 sm:gap-4 ${row.is_read ? "opacity-65" : "bg-[#f5f6eb] px-3"}`}>
              <span className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${row.is_read ? "bg-stone-300" : "bg-[#9bbd22]"}`} aria-hidden="true"/>
              <div className="min-w-0 flex-1">
                <p className="text-[9px] font-black tracking-[0.2em] text-muted">{typeLabel[row.type] ?? "UPDATE"}</p>
                <p className="mt-1 text-sm font-bold">{row.title}</p>
                {row.body && <p className="mt-1 break-words text-sm text-muted">{row.body}</p>}
                <p className="mt-2 text-[10px] text-muted">{new Date(row.created_at).toLocaleString("th-TH",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Bangkok"})}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs">
                  <form action={openNotification}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="underline underline-offset-4">เปิดรายการ ↗</button>
                  </form>
                  {!row.is_read && <form action={markNotificationRead}><input type="hidden" name="id" value={row.id}/><button className="underline underline-offset-4">ทำเครื่องหมายว่าอ่านแล้ว</button></form>}
                </div>
              </div>
            </article>
          );
        })}
        {rows.length === 0 && <div className="py-16 text-center"><p className="font-display text-2xl">You're all caught up.</p><p className="mt-2 text-sm text-muted">เมื่อมีข้อความหรือความเคลื่อนไหว ระบบจะแจ้งให้ทราบที่นี่</p></div>}
      </div>
    </section>
  );
}
