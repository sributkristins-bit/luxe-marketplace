import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.json({ tracked: false }, { status: 503 });
  const body = await request.json().catch(() => null) as { visitorId?: string } | null;
  if (!body?.visitorId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.visitorId)) {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }
  const client = createClient(url, key, { auth: { persistSession: false } });
  const { error } = await client.rpc("record_site_visit", { p_visitor_id: body.visitorId });
  return NextResponse.json({ tracked: !error }, { status: error ? 400 : 200 });
}
