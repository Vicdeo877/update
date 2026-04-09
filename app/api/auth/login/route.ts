import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonErr, getCartToken } from "@/lib/server/http";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { mergeGuestCart } from "@/lib/server/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    
    if (!email || !password) {
      return jsonErr("Email and password required");
    }

    // 1. Initialize Supabase Server Client
    const supabase = createSupabaseServerClient();

    // 2. Sign in via Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      // Handle the case where email verification is required
      if (authError.message === "Email not confirmed") {
        return jsonErr("Please verify your email before logging in.", 401);
      }
      return jsonErr("Invalid credentials", 401);
    }

    if (!authData.user) {
      return jsonErr("Login failed", 500);
    }

    // 3. Find/Sync local Prisma user
    let user = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { supabaseId: authData.user.id }
        ]
      }
    });

    // If for some reason the local user doesn't exist but the Supabase user does (edge case),
    // we create it now.
    if (!user) {
        user = await prisma.user.create({
            data: {
                email,
                fullName: authData.user.user_metadata?.full_name || "New User",
                username: authData.user.user_metadata?.username || `user_${Date.now()}`,
                supabaseId: authData.user.id,
                role: "customer",
            }
        });
    } else if (!user.supabaseId) {
        // Link existing user if they registered before the migration
        user = await prisma.user.update({
            where: { id: user.id },
            data: { supabaseId: authData.user.id }
        });
    }

    if (user.isActive === false) {
        return jsonErr("Your account has been deactivated.", 403);
    }

    // 4. Merge Guest Cart
    const guestCart = getCartToken();
    if (guestCart) {
        await mergeGuestCart(user.id, guestCart);
    }

    // 5. Response
    // Supabase Auth Helpers automatically handle the cookie setting in createServerClient
    const res = NextResponse.json({
      success: true,
      message: "OK",
      data: {
        user: {
          id: user.id,
          email: user.email,
          full_name: user.fullName,
          role: user.role,
        }
      },
    });

    if (guestCart) {
      res.headers.append(
        "Set-Cookie",
        `bf_cart=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === "production" ? "; Secure" : ""}`
      );
    }

    return res;
  } catch (e) {
    console.error("Login error:", e);
    return jsonErr("Login failed", 500);
  }
}
