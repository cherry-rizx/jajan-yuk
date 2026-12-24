"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Settings,
  CreditCard,
  HelpCircle,
  FileText,
  Shield,
  Info,
  LogOut,
  ChevronRight,
  Store,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";
import Link from "next/link";

const menuItems = [
  { href: "/account/profile", label: "Informasi Pribadi", icon: User },
  { href: "/account/orders", label: "Pesanan Saya", icon: FileText },
  { href: "/account/payment", label: "Metode Pembayaran", icon: CreditCard },
  { href: "/account/notifications-settings", label: "Pengaturan Notifikasi", icon: Settings },
  { href: "/account/help", label: "Bantuan & Pusat Layanan", icon: HelpCircle },
  { href: "/terms", label: "Syarat & Ketentuan", icon: FileText },
  { href: "/privacy", label: "Kebijakan Privasi", icon: Shield },
  { href: "/about", label: "Tentang Kami", icon: Info },
];

const statusBadge = {
  pending: { text: "Menunggu Verifikasi", color: "bg-yellow-100 text-yellow-700" },
  verified: { text: "Terverifikasi", color: "bg-green-100 text-green-700" },
  rejected: { text: "Ditolak", color: "bg-red-100 text-danger" },
  suspended: { text: "Ditangguhkan", color: "bg-gray-100 text-muted" },
};

export default function AccountPage() {
  const router = useRouter();
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const [profileRes, pointsRes] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", user.id).single(),
      supabase.from("loyalty_points").select("points").eq("user_id", user.id),
    ]);

    if (profileRes.data) setProfile(profileRes.data);
    if (pointsRes.data) {
      setLoyaltyPoints(pointsRes.data.reduce((sum, p) => sum + p.points, 0));
    }
    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="bg-primary px-4 pb-6 pt-12">
        <h1 className="mb-4 text-xl font-bold text-white">Akun</h1>
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name}
              className="h-16 w-16 rounded-full border-2 border-white/30 object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 text-2xl font-bold text-white">
              {profile?.full_name?.charAt(0).toUpperCase() || "?"}
            </div>
          )}
          <div>
            <h2 className="text-lg font-semibold text-white">
              {profile?.full_name || "User"}
            </h2>
            {profile?.nim && (
              <p className="text-sm text-white/70">NIM: {profile.nim}</p>
            )}
            {profile && (
              <span
                className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                  statusBadge[profile.status].color
                }`}
              >
                {statusBadge[profile.status].text}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Poin Jajan Card */}
      <div className="px-4 py-4">
        <Link
          href="/account/points"
          className="mb-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-primary to-orange-400 p-4"
        >
          <div>
            <p className="text-xs text-white/80">Poin Jajan Kamu</p>
            <p className="text-2xl font-bold text-white">{loyaltyPoints}</p>
            <p className="text-[10px] text-white/60">
              Kumpulkan poin dari setiap transaksi
            </p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20">
            <span className="text-2xl">🎁</span>
          </div>
        </Link>
      </div>

      {/* Jadi Penjual CTA - only for verified buyers */}
      {profile?.role === "buyer" && profile?.status === "verified" && (
        <div className="px-4 pb-4">
          <div className="flex items-center gap-3 rounded-xl border-2 border-dashed border-primary/30 bg-primary-light p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <Store size={20} className="text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-secondary">
                Mau jualan di kampus?
              </p>
              <p className="text-[10px] text-muted">
                Daftar sebagai penjual dan mulai berjualan
              </p>
            </div>
            <Link
              href="/become-seller"
              className="shrink-0 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white"
            >
              Mulai
            </Link>
          </div>
        </div>
      )}

      {/* Menu */}
      <div className="px-4 pb-4">
        <div className="overflow-hidden rounded-xl border border-border">
          {menuItems.map((item, i) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 ${
                  i < menuItems.length - 1 ? "border-b border-border" : ""
                }`}
              >
                <Icon size={18} className="text-muted" />
                <span className="flex-1 text-sm text-secondary">
                  {item.label}
                </span>
                <ChevronRight size={16} className="text-muted" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Logout */}
      <div className="px-4 pb-8">
        <button
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-danger py-3.5 text-sm font-semibold text-danger transition-colors hover:bg-red-50"
        >
          <LogOut size={18} />
          Keluar
        </button>
      </div>
    </div>
  );
}
