import { NextResponse, type NextRequest } from "next/server";
import { createAuthClient } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const supabase = await createAuthClient();

  if (!supabase || !code) {
    return NextResponse.redirect(new URL("/login?message=oauth_failed", url.origin));
  }

  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
  if (exchangeError) {
    return NextResponse.redirect(new URL("/login?message=oauth_failed", url.origin));
  }

  const { data, error: userError } = await supabase.auth.getUser();
  const user = data.user;
  if (userError || !user) {
    return NextResponse.redirect(new URL("/login?message=oauth_failed", url.origin));
  }

  // Preserve an existing Admin profile; never grant Admin from user-editable metadata.
  const metadata = user.user_metadata ?? {};
  // New OAuth signups always start as buyers; seller access requires the separate onboarding flow.
  const requestedRole = "buyer";

  const displayName = String(
    metadata.display_name ?? metadata.full_name ?? metadata.name ?? user.email?.split("@")[0] ?? "สมาชิก",
  );
  const shopName = String(url.searchParams.get("shop") ?? metadata.shop_name ?? "");
  const province = String(url.searchParams.get("province") ?? metadata.province ?? "");
  const phone = String(metadata.phone ?? "");

  const { data: accountRole, error: profileError } = await supabase.rpc("ensure_marketplace_profile", {
    p_role: requestedRole,
    p_display_name: displayName,
    p_shop_name: shopName,
    p_province: province,
    p_phone: phone,
  });

  if (profileError) {
    return NextResponse.redirect(new URL("/login?message=profile_failed", url.origin));
  }

  // Allow only this fixed internal destination; never accept an arbitrary redirect URL.
  const next = url.searchParams.get("next");
  if (next === "/reset-password" || next === "/sell/start") {
    return NextResponse.redirect(new URL(next, url.origin));
  }

  if (accountRole === "admin") {
    return NextResponse.redirect(new URL("/admin", url.origin));
  }
  return NextResponse.redirect(new URL(accountRole === "seller" ? "/sell" : "/products", url.origin));
}
