import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonErr } from "@/lib/server/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const full_name = String(body.full_name ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : undefined;

    if (!email || !password || !full_name || !username) {
      return jsonErr("Missing required fields");
    }

    if (password.length < 8) {
      return jsonErr("Password must be at least 8 characters");
    }

    // 1. Check if user already exists in local DB
    const exists = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (exists) return jsonErr("Email or username already registered", 400);

    // 2. Initialize Supabase Server Client
    const supabase = createSupabaseServerClient();

    // 3. Sign up via Supabase Auth
    // This will send a verification email if that feature is enabled in Supabase dashboard
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name,
          username,
        },
      },
    });

    if (authError) {
      return jsonErr(authError.message, 400);
    }

    if (!authData.user) {
      return jsonErr("Registration failed", 500);
    }

    // 4. Create local Prisma profile
    // We create the local record to store the profile and link it via supabaseId
    const user = await prisma.user.create({
      data: {
        email,
        username,
        fullName: full_name,
        phone,
        supabaseId: authData.user.id,
        role: "customer",
      },
    });

    // 5. Check if verification is needed
    // In Supabase, if "Confirm Email" is active, authData.session will be null.
    const requiresVerification = !authData.session;

    return NextResponse.json({
      success: true,
      pendingVerification: requiresVerification,
      message: requiresVerification 
        ? "Please check your email to verify your account." 
        : "Registration successful!",
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.fullName,
          role: user.role,
        }
      }
    });

  } catch (e) {
    console.error("Registration error:", e);
    return jsonErr("An unexpected error occurred during registration", 500);
  }
}
