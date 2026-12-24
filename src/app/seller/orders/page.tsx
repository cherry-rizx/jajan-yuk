"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ChevronRight, Package } from "lucide-react";
import type { Order } from "@/types/database";

type OrderSummary = Order & {
  profiles: { full_name: string } | null;
  order_items: { quantity: number }[];
};

const statusLabel: Record<string, { text: string; color: string }> = {
  pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { text: "Dikonfirmasi", color: "bg-blue-100 text-blue-700" },
  processing: { text: "Diproses", color: "bg-orange-100 text-primary" },
  ready: { text: "Siap Diambil", color: "bg-green-100 text-green-700" },
  completed: { text: "Selesai", color: "bg-gray-100 text-muted" },
  cancelled: { text: "Dibatalkan", color: "bg-red-100 text-danger" },
};

export default function SellerOrdersPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!store) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("orders")
      .select("*, profiles:buyer_id(full_name), order_items(quantity)")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false });

    if (data) setOrders(data as unknown as OrderSummary[]);
    setLoading(false);
  }

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">Pesanan Masuk</h1>

      {/* Filter */}
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {[
          { value: "all", label: "Semua" },
          { value: "pending", label: "Menunggu" },
          { value: "confirmed", label: "Dikonfirmasi" },
          { value: "processing", label: "Diproses" },
          { value: "ready", label: "Siap" },
          { value: "completed", label: "Selesai" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium ${
              filter === f.value
                ? "bg-primary text-white"
                : "bg-white text-secondary border border-border"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white py-16">
          <Package size={40} className="text-muted/30" />
          <p className="text-sm text-muted">Tidak ada pesanan</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map((order) => {
            const badge = statusLabel[order.status] || statusLabel.pending;
            return (
              <Link
                key={order.id}
                href={`/seller/orders/${order.id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 hover:shadow-sm"
              >
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-secondary">
                      {order.order_number}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.color}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    Pembeli: {order.profiles?.full_name || "—"}
                  </p>
                  <p className="text-xs text-muted">
                    {order.order_items.reduce((s, i) => s + i.quantity, 0)} item
                    {" · "}
                    {new Date(order.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="mt-1 text-sm font-bold text-primary">
                    Rp{order.total_amount.toLocaleString("id-ID")}
                  </p>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
