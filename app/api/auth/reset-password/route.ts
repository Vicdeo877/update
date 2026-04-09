import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { jsonErr } from "@/lib/server/http";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { password } = await req.json();

    if (!password || password.length < 8) {
      return jsonErr("Password must be at least 8 characters", 400);
    }

    const supabase = createSupabaseServerClient();
    
    // Check if the user is authenticated (which they should be, via the callback exchangeCodeForSession)
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return jsonErr("Not authorized. Your reset link may have expired.", 401);
    }

    // Update password in Supabase Auth
    const { error: updateError } = await supabase.auth.updateUser({
      password: password
    });

    if (updateError) {
      return jsonErr(updateError.message, 400);
    }

    // Also update the fallback passwordHash in Prisma if they use basic login
    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.updateMany({
      where: { supabaseId: user.id },
      data: { passwordHash }
    });

    return NextResponse.json({
      success: true,
      message: "Password updated successfully!"
    });

  } catch (e) {
    console.error("Reset password unexpected error:", e);
    return jsonErr("An unexpected error occurred", 500);
  }
}
