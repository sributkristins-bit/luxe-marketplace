import { NextResponse } from "next/server";
import { createAuthClient } from "@/lib/auth";

export async function POST() {
  const supabase = await createAuthClient();
  if (!supabase) return NextResponse.json({ tracked: false }, { status: 503 });

  const { data: auth, error: authError } = await supabase.auth.getClaims();
  const userId = typeof auth?.claims?.sub === "string" ? auth.claims.sub : null;
  if (authError || !userId) {
    return NextResponse.json({ tracked: false, reason: "sign_in_required" }, { status: 401 });
  }

  const { error } = await supabase.rpc("record_site_visit", { p_visitor_id: userId });
  return NextResponse.json({ tracked: !error }, { status: error ? 400 : 200 });
}
