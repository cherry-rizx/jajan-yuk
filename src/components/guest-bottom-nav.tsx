"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, LogIn } from "lucide-react";

const navItems = [
  { href: "/guest", label: "Beranda", icon: Home },
  { href: "/guest/jelajah", label: "Jelajah", icon: Search },
  { href: "/login", label: "Masuk", icon: LogIn },
];

export default function GuestBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-white">
      <div className="mx-auto flex max-w-[393px] items-center justify-around py-2">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 ${
                isActive ? "text-primary" : "text-muted"
              }`}
            >
              <Icon size={22} strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
