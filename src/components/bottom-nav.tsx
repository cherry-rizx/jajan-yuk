"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingCart, Bell, UserCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const navItems = [
  { href: "/beranda", label: "Beranda", icon: Home },
  { href: "/jelajah", label: "Jelajah", icon: Search },
  { href: "/cart", label: "Keranjang", icon: ShoppingCart },
  { href: "/notifications", label: "Notifikasi", icon: Bell },
  { href: "/account", label: "Akun", icon: UserCircle },
];

export default function BottomNav() {
  const pathname = usePathname();
  const [unreadNotifs, setUnreadNotifs] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    loadBadges();
  }, [pathname]);

  async function loadBadges() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [notifsRes, cartRes] = await Promise.all([
      supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false),
      supabase
        .from("cart_items")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

    setUnreadNotifs(notifsRes.count || 0);
    setCartCount(cartRes.count || 0);
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white">
      <div className="mx-auto flex max-w-[393px] items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          const badge =
            item.href === "/notifications"
              ? unreadNotifs
              : item.href === "/cart"
                ? cartCount
                : 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center gap-0.5 px-3 py-1 ${
                isActive ? "text-primary" : "text-muted"
              }`}
            >
              <div className="relative">
                <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
                {badge > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-bold text-white">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
