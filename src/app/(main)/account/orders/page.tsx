"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight, Package } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Order, Store } from "@/types/database";
import Link from "next/link";

type OrderWithStore = Order & { store: Pick<Store, "name"> };

const statusLabel: Record<string, { text: string; color: string }> = {
  pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { text: "Dikonfirmasi", color: "bg-blue-100 text-blue-700" },
  processing: { text: "Diproses", color: "bg-orange-100 text-primary" },
  ready: { text: "Siap Diambil", color: "bg-green-100 text-green-700" },
  completed: { text: "Selesai", color: "bg-gray-100 text-muted" },
  cancelled: { text: "Dibatalkan", color: "bg-red-100 text-danger" },
};

export default function OrdersPage() {
  const router = useRouter();
  const supabase = createClient();

  const [orders, setOrders] = useState<OrderWithStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    const { data } = await supabase
      .from("orders")
      .select("*, store:stores(name)")
      .order("created_at", { ascending: false });

    if (data) setOrders(data as unknown as OrderWithStore[]);
    setLoading(false);
  }

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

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
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">Pesanan Saya</h1>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto px-4 py-3">
        {[
          { value: "all", label: "Semua" },
          { value: "pending", label: "Menunggu" },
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
                : "bg-gray-100 text-secondary"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Orders */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16">
          <Package size={48} className="text-muted/30" />
          <p className="text-sm text-muted">Belum ada pesanan</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-4 pb-4">
          {filtered.map((order) => {
            const badge = statusLabel[order.status] || statusLabel.pending;
            return (
              <Link
                key={order.id}
                href={`/order/${order.id}`}
                className="flex items-center gap-3 rounded-xl border border-border p-4 hover:shadow-sm"
              >
                <div className="flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-secondary">
                      {order.store.name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.color}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                  <p className="text-xs text-muted">{order.order_number}</p>
                  <p className="mt-1 text-sm font-bold text-primary">
                    Rp{order.total_amount.toLocaleString("id-ID")}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {new Date(order.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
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
