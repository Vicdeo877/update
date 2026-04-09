import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST() {
  try {
    const supabase = createSupabaseServerClient();
    
    // 1. Sign out from Supabase (clears Supabase session cookies internally)
    await supabase.auth.signOut();

    const res = NextResponse.json({ 
        success: true, 
        message: "Successfully logged out" 
    });

    // 2. Clear our legacy bf_session and other potential cookies manually just in case
    const cookieOptions = "Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
    const secureFlag = process.env.NODE_ENV === "production" ? "; Secure" : "";
    
    res.headers.append("Set-Cookie", `bf_session=; ${cookieOptions}${secureFlag}`);
    res.headers.append("Set-Cookie", `bf_cart=; ${cookieOptions}${secureFlag}`);

    return res;
  } catch (e) {
    console.error("Logout error:", e);
    return NextResponse.json({ success: false, message: "Logout failed" }, { status: 500 });
  }
}
