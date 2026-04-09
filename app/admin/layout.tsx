"use client";

import { useAuth } from "@/context/AuthContext";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import {
  LayoutDashboard, ShoppingBag, Package, Tag, Image, FileText,
  Star, Leaf, LogOut, ChevronRight, Loader2, Users, UserCog, Settings, Percent,
  Bell,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ChatBot } from "@/components/ChatBot";
import ThemeRoot from "@/components/ThemeRoot";
import { useState } from "react";
import api from "@/lib/api";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/admins", label: "Admin users", icon: UserCog },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/content/banners", label: "Banners", icon: Image },
  { href: "/admin/content/offers", label: "Offers & deals", icon: Percent },
  { href: "/admin/content/blog", label: "Blog Posts", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [newOrdersCount, setNewOrdersCount] = useState(0);

  /* Poll for new orders every 30 seconds */
  useEffect(() => {
    if (user?.role !== "admin") return;
    
    const checkNewOrders = async () => {
        try {
            const res = await api.get("/admin/orders?status=pending&per_page=1");
            const count = res.data?.pagination?.total ?? 0;
            setNewOrdersCount(count);
        } catch (e) {
            console.error("Failed to fetch new orders count", e);
        }
    };

    checkNewOrders();
    const interval = setInterval(checkNewOrders, 30000);
    return () => clearInterval(interval);
  }, [user]);

  useEffect(() => {
    if (!loading) {
      if (!user) router.replace("/login");
      else if (user.role !== "admin") router.replace("/");
    }
  }, [user, loading, router]);

  /* ── Loading state ── */
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground/60">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm font-medium">Loading admin panel…</p>
        </div>
      </div>
    );
  }

  /* ── Not authenticated / not admin — show redirect message ── */
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground/60">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-sm">Redirecting to login…</p>
        </div>
      </div>
    );
  }

  const isActive = (item: { href: string; exact?: boolean }) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* ── Desktop Sidebar ── */}
      <aside className="hidden md:flex flex-col w-64 bg-card text-muted-foreground shrink-0 fixed inset-y-0 left-0 z-30 border-r border-card">
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-card">
          <div className="w-9 h-9 bg-primary dark:bg-primary/20 rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-primary/20">
            <Leaf className="w-5 h-5 text-white dark:text-primary" />
          </div>
          <div>
            <p className="font-bold text-foreground text-sm leading-tight">BlissFruitz</p>
            <p className="text-[10px] text-primary font-bold uppercase tracking-wider">Admin Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group",
                  active
                    ? "bg-primary text-white shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                )}
              >
                <item.icon className={cn("w-4 h-4 shrink-0 transition-colors", active ? "text-white" : "text-muted-foreground/70 group-hover:text-foreground")} />
                <span className="flex-1">{item.label}</span>
                {item.label === "Orders" && newOrdersCount > 0 && (
                  <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-pulse mr-1">
                    {newOrdersCount}
                  </span>
                )}
                {active && <ChevronRight className="w-3.5 h-3.5 opacity-70" />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="px-3 py-4 border-t border-card">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center shrink-0 border border-primary/20 shadow-sm">
              {user.full_name?.[0]?.toUpperCase() ?? "A"}
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-foreground truncate uppercase tracking-wide">{user.full_name}</p>
              <p className="text-[10px] text-muted-foreground truncate opacity-70 italic">{user.email}</p>
            </div>
          </div>
          <button
            onClick={async () => { await logout(); router.push("/"); }}
            className="flex items-center gap-2 w-full px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-red-500 hover:bg-red-500/5 rounded-xl transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* ── Mobile Top Bar ── */}
      <div className="md:hidden fixed top-0 inset-x-0 z-40 bg-card text-foreground flex items-center gap-3 px-4 py-3 border-b border-card shadow-sm">
        <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center shadow-sm">
          <Leaf className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-xs uppercase tracking-widest flex-1">Bliss Admin</span>
        <div className="flex gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              title={item.label}
              className={cn(
                "p-2 rounded-lg transition-all",
                isActive(item) ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-muted/50"
              )}
            >
              <item.icon className="w-4 h-4" />
            </Link>
          ))}
        </div>
      </div>

      {/* ── Page Content ── */}
      <div className="flex-1 md:ml-64 pt-14 md:pt-0 min-h-screen">
        <div className="p-4 md:p-8">
          {children}
        </div>
      </div>

    </div>
  );
}
