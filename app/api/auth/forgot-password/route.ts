import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jsonErr } from "@/lib/server/http";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const cleanEmail = String(email ?? "").trim().toLowerCase();

    if (!cleanEmail) {
      return jsonErr("Email is required", 400);
    }

    const supabase = createSupabaseServerClient();
    
    // We send them to the callback route with ?next=/reset-password so that after verifying
    // the code they end up on the page to actually input the new password.
    const origin = process.env.NEXT_PUBLIC_API_URL || req.headers.get("origin") || "http://localhost:3000";
    
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`
    });

    if (error) {
      // Don't leak whether the email exists or not for security reasons,
      // but in this case we'll just log it and return success anyway.
      console.error("Forgot password error:", error.message);
    }

    return NextResponse.json({
      success: true,
      message: "If this email is registered, you will receive a password reset link shortly."
    });

  } catch (e) {
    console.error("Forgot password unexpected error:", e);
    return jsonErr("An unexpected error occurred", 500);
  }
}
