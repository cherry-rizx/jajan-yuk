"use client";

import { useState, useEffect } from "react";
import { Users, Store, ShoppingBag, CreditCard, AlertCircle, DollarSign } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

interface Stats {
  totalUsers: number;
  pendingVerifications: number;
  totalStores: number;
  activeStores: number;
  totalOrders: number;
  pendingOrders: number;
  pendingSubscriptions: number;
  subscriptionRevenue: number;
  orderRevenue: number;
}

export default function AdminDashboard() {
  const supabase = createClient();
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    pendingVerifications: 0,
    totalStores: 0,
    activeStores: 0,
    totalOrders: 0,
    pendingOrders: 0,
    pendingSubscriptions: 0,
    subscriptionRevenue: 0,
    orderRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    const [usersRes, pendingRes, storesRes, activeStoresRes, ordersRes, pendingOrdersRes, pendingSubsRes, revenueRes, orderRevenueRes] =
      await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase.from("stores").select("id", { count: "exact", head: true }),
        supabase
          .from("stores")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase
          .from("orders")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase
          .from("seller_subscriptions")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
        supabase
          .from("seller_subscriptions")
          .select("price")
          .eq("status", "active"),
        supabase
          .from("orders")
          .select("total_amount")
          .eq("payment_status", "confirmed"),
      ]);

    setStats({
      totalUsers: usersRes.count || 0,
      pendingVerifications: pendingRes.count || 0,
      totalStores: storesRes.count || 0,
      activeStores: activeStoresRes.count || 0,
      totalOrders: ordersRes.count || 0,
      pendingOrders: pendingOrdersRes.count || 0,
      pendingSubscriptions: pendingSubsRes.count || 0,
      subscriptionRevenue: (revenueRes.data || []).reduce(
        (sum, s) => sum + s.price,
        0
      ),
      orderRevenue: (orderRevenueRes.data || []).reduce(
        (sum, o) => sum + o.total_amount,
        0
      ),
    });
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const statCards = [
    {
      label: "Total User",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Toko Aktif",
      value: `${stats.activeStores}/${stats.totalStores}`,
      icon: Store,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Total Pesanan",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "bg-orange-100 text-primary",
    },
    {
      label: "Pesanan Pending",
      value: stats.pendingOrders,
      icon: AlertCircle,
      color: "bg-yellow-100 text-yellow-600",
    },
    {
      label: "Volume Transaksi",
      value: `Rp${stats.orderRevenue.toLocaleString("id-ID")}`,
      icon: DollarSign,
      color: "bg-teal-100 text-teal-600",
    },
    {
      label: "Pendapatan Langganan",
      value: `Rp${stats.subscriptionRevenue.toLocaleString("id-ID")}`,
      icon: CreditCard,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const alerts = [
    {
      condition: stats.pendingVerifications > 0,
      text: `${stats.pendingVerifications} user menunggu verifikasi KTM`,
      href: "/admin/users",
      color: "bg-yellow-50 border-yellow-200 text-yellow-700",
    },
    {
      condition: stats.pendingSubscriptions > 0,
      text: `${stats.pendingSubscriptions} langganan menunggu konfirmasi`,
      href: "/admin/subscriptions",
      color: "bg-blue-50 border-blue-200 text-blue-700",
    },
  ].filter((a) => a.condition);

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-secondary">
        Admin Dashboard
      </h1>
      <p className="mb-6 text-sm text-muted">
        Kelola platform Jajan Yuk
      </p>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="mb-6 flex flex-col gap-2">
          {alerts.map((alert) => (
            <Link
              key={alert.href}
              href={alert.href}
              className={`flex items-center gap-3 rounded-lg border p-3 ${alert.color}`}
            >
              <AlertCircle size={18} />
              <span className="flex-1 text-sm font-medium">{alert.text}</span>
              <span className="text-xs">Lihat →</span>
            </Link>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-3">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-white p-4"
            >
              <div className={`mb-2 inline-flex rounded-lg p-2 ${stat.color}`}>
                <Icon size={18} />
              </div>
              <p className="text-lg font-bold text-secondary">{stat.value}</p>
              <p className="text-xs text-muted">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-border bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-secondary">
          Aksi Cepat
        </h2>
        <div className="grid grid-cols-2 gap-2">
          {navItems.slice(1).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2 rounded-lg border border-border p-3 text-sm text-secondary hover:bg-gray-50"
              >
                {Icon && <Icon size={16} className="text-muted" />}
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const navItems = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/users", label: "Verifikasi User", icon: Users },
  { href: "/admin/subscriptions", label: "Langganan", icon: CreditCard },
  { href: "/admin/stores", label: "Toko", icon: Store },
  { href: "/admin/orders", label: "Pesanan", icon: ShoppingBag },
  { href: "/admin/locations", label: "Lokasi", icon: MapPin },
  { href: "/admin/categories", label: "Kategori", icon: Tag },
  { href: "/admin/notifications", label: "Broadcast", icon: Bell },
];

import { MapPin, Tag, Bell } from "lucide-react";
