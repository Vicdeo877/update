"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";
import { getProfile, logout as apiLogout } from "@/lib/api";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

export interface User {
  id: number;
  username?: string;
  email: string;
  full_name: string;
  phone?: string;
  role: "customer" | "admin";
  /** Present after getProfile(); false for Google-only accounts until they set a password. */
  has_password?: boolean;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  refresh: () => Promise<void>;
  setUser: (u: User | null) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const PROFILE_FETCH_MS = 18_000;

export function AuthProvider({ 
  children, 
  initialUser = null,
  handledHydration = false 
}: { 
  children: ReactNode;
  initialUser?: User | null;
  handledHydration?: boolean;
}) {
  const [user, setUserState] = useState<User | null>(initialUser);
  const [loading, setLoading] = useState(!handledHydration);
  const supabase = createSupabaseBrowserClient();

  const fetchLocalProfile = useCallback(async () => {
    // Only fetch if we haven't already hydrated or if we're explicitly asked to refresh
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), PROFILE_FETCH_MS);
    try {
      const data = await getProfile({ signal: controller.signal });
      setUserState(data as User | null);
    } catch {
      setUserState(null);
    } finally {
      clearTimeout(t);
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // 1. Initial Profile Fetch on mount (if NO server hydration happened)
    if (!handledHydration) {
      fetchLocalProfile();
    } else {
      setLoading(false);
    }

    // 2. Listen for Auth State Changes (login, logout, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log("Auth event:", event);
      if (session) {
        // If we have a session but no local user, or it's a new login
        if (event === "SIGNED_IN") {
            await fetchLocalProfile();
        }
      } else {
        // If logged out
        setUserState(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchLocalProfile, supabase.auth, handledHydration]);

  const logout = useCallback(async () => {
    try {
      // Sign out from Supabase (this will trigger onAuthStateChange above)
      await supabase.auth.signOut();
      // Also call our API to clear any server-side state if necessary
      await apiLogout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setUserState(null);
    }
  }, [supabase.auth]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        refresh: fetchLocalProfile,
        setUser: setUserState,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
