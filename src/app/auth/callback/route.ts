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

  // These values are used only to create the account's initial role/profile.
  // The database RPC keeps an existing profile's role unchanged and never accepts admin.
  const metadata = user.user_metadata ?? {};
  const roleParam = url.searchParams.get("role");
  const requestedRole = roleParam === "seller" ? "seller" : "buyer";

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

  const finalRole = accountRole === "seller" ? "seller" : "buyer";
  return NextResponse.redirect(new URL(finalRole === "seller" ? "/sell" : "/products", url.origin));
}
