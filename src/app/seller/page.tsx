"use client";

import { useState, useEffect } from "react";
import { ShoppingBag, Package, DollarSign, Clock, Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import type { Order, Store } from "@/types/database";

type OrderWithItems = Order & { order_items: { quantity: number }[] };

export default function SellerDashboard() {
  const supabase = createClient();

  const [store, setStore] = useState<Store | null>(null);
  const [recentOrders, setRecentOrders] = useState<OrderWithItems[]>([]);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalProducts: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!store) return;

    const channel = supabase
      .channel("seller-new-orders")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "orders",
          filter: `store_id=eq.${store.id}`,
        },
        () => {
          loadDashboard();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `store_id=eq.${store.id}`,
        },
        () => {
          loadDashboard();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [store?.id]);

  async function loadDashboard() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Get store
    const { data: storeData } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", user.id)
      .single();

    if (!storeData) {
      setStore(null);
      setLoading(false);
      return;
    }

    setStore(storeData);

    // Load stats in parallel
    const [ordersRes, productsRes, recentRes] = await Promise.all([
      supabase
        .from("orders")
        .select("id, status, total_amount, payment_status")
        .eq("store_id", storeData.id),
      supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("store_id", storeData.id),
      supabase
        .from("orders")
        .select("*, order_items(quantity)")
        .eq("store_id", storeData.id)
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    const orders = ordersRes.data || [];
    setStats({
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === "pending").length,
      totalProducts: productsRes.count || 0,
      totalRevenue: orders
        .filter((o) => o.payment_status === "confirmed")
        .reduce((sum, o) => sum + o.total_amount, 0),
    });

    if (recentRes.data)
      setRecentOrders(recentRes.data as unknown as OrderWithItems[]);

    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  // No store yet — prompt to create
  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary-light">
          <Package size={40} className="text-primary" />
        </div>
        <h2 className="text-xl font-bold text-secondary">
          Belum punya toko?
        </h2>
        <p className="max-w-sm text-sm text-muted">
          Buat toko kamu dulu untuk mulai berjualan di Jajan Yuk
        </p>
        <Link
          href="/seller/store"
          className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Buat Toko
        </Link>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Pesanan",
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: "bg-blue-100 text-blue-600",
    },
    {
      label: "Pesanan Baru",
      value: stats.pendingOrders,
      icon: Clock,
      color: "bg-orange-100 text-primary",
    },
    {
      label: "Total Produk",
      value: stats.totalProducts,
      icon: Package,
      color: "bg-green-100 text-green-600",
    },
    {
      label: "Pendapatan",
      value: `Rp${stats.totalRevenue.toLocaleString("id-ID")}`,
      icon: DollarSign,
      color: "bg-purple-100 text-purple-600",
    },
  ];

  const statusLabel: Record<string, string> = {
    pending: "Menunggu",
    confirmed: "Dikonfirmasi",
    processing: "Diproses",
    ready: "Siap",
    completed: "Selesai",
    cancelled: "Batal",
  };

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold text-secondary">Dashboard</h1>
      <p className="mb-6 text-sm text-muted">Selamat datang, {store.name}</p>

      {/* Pending Orders Alert */}
      {stats.pendingOrders > 0 && (
        <Link
          href="/seller/orders?filter=pending"
          className="mb-4 flex items-center gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 animate-pulse"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary">
            <Bell size={18} className="text-white" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-secondary">
              {stats.pendingOrders} Pesanan Baru!
            </p>
            <p className="text-xs text-muted">
              Ketuk untuk melihat dan konfirmasi pesanan
            </p>
          </div>
        </Link>
      )}

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3">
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

      {/* Recent Orders */}
      <div className="rounded-xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-secondary">
            Pesanan Terbaru
          </h2>
          <Link
            href="/seller/orders"
            className="text-xs font-medium text-primary"
          >
            Lihat Semua
          </Link>
        </div>
        {recentOrders.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">
            Belum ada pesanan
          </p>
        ) : (
          <div>
            {recentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/seller/orders/${order.id}`}
                className="flex items-center justify-between border-b border-border px-4 py-3 last:border-0 hover:bg-gray-50"
              >
                <div>
                  <p className="text-sm font-medium text-secondary">
                    {order.order_number}
                  </p>
                  <p className="text-xs text-muted">
                    {order.order_items.reduce((s, i) => s + i.quantity, 0)} item
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-primary">
                    Rp{order.total_amount.toLocaleString("id-ID")}
                  </p>
                  <p className="text-[10px] text-muted">
                    {statusLabel[order.status] || order.status}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
