import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ tracked: false, reason: "analytics_not_configured" }, { status: 503 });

  const body = await request.json().catch(() => null) as { productId?: string; visitorId?: string; eventType?: string } | null;
  if (!body?.productId || body.productId.length > 80 || !body.visitorId ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.visitorId)) {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }

  const client = createClient(url, key, { auth: { persistSession: false } });
  const rpc = body.eventType === "click" ? "record_product_click" : "record_product_view";
  const { error } = await client.rpc(rpc, {
    p_product_id: body.productId,
    p_visitor_id: body.visitorId,
  });
  if (error) return NextResponse.json({ tracked: false }, { status: 400 });
  return NextResponse.json({ tracked: true });
}
