import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { productId?: string; eventType?: string } | null;
  if (!body?.productId || body.productId.length > 80) {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }

  const supabase = await createAuthClient();
  if (!supabase) return NextResponse.json({ tracked: false }, { status: 503 });

  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = typeof auth?.claims?.sub === "string" ? auth.claims.sub : null;
  if (authError || !userId) {
    return NextResponse.json({ tracked: false, reason: "sign_in_required" }, { status: 401 });
  }

  const rpc = body.eventType === "click" ? "record_product_click" : "record_product_view";
  const { error } = await supabase.rpc(rpc, {
    p_product_id: body.productId,
    p_visitor_id: userId,
  });
  if (error) return NextResponse.json({ tracked: false }, { status: 400 });
  return NextResponse.json({ tracked: true });
}
