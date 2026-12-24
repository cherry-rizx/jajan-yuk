"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Order, Store, Profile } from "@/types/database";

type OrderAdmin = Order & {
  stores: Pick<Store, "name">;
  profiles: Pick<Profile, "full_name">;
};

const statusLabel: Record<string, { text: string; color: string }> = {
  pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { text: "Dikonfirmasi", color: "bg-blue-100 text-blue-700" },
  processing: { text: "Diproses", color: "bg-orange-100 text-primary" },
  ready: { text: "Siap", color: "bg-green-100 text-green-700" },
  completed: { text: "Selesai", color: "bg-gray-100 text-muted" },
  cancelled: { text: "Batal", color: "bg-red-100 text-danger" },
};

export default function AdminOrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<OrderAdmin[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    const { data } = await supabase
      .from("orders")
      .select("*, stores:store_id(name), profiles:buyer_id(full_name)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (data) setOrders(data as unknown as OrderAdmin[]);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">Semua Pesanan</h1>

      {orders.length === 0 ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <p className="text-sm text-muted">Belum ada pesanan</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-gray-50">
              <tr>
                <th className="px-4 py-3 font-medium text-muted">Order</th>
                <th className="px-4 py-3 font-medium text-muted">Pembeli</th>
                <th className="px-4 py-3 font-medium text-muted">Toko</th>
                <th className="px-4 py-3 font-medium text-muted">Total</th>
                <th className="px-4 py-3 font-medium text-muted">Status</th>
                <th className="px-4 py-3 font-medium text-muted">Tanggal</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const badge =
                  statusLabel[order.status] || statusLabel.pending;
                return (
                  <tr
                    key={order.id}
                    className="border-b border-border last:border-0"
                  >
                    <td className="px-4 py-3 text-xs font-medium text-secondary">
                      {order.order_number}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {order.profiles.full_name}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {order.stores.name}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-primary">
                      Rp{order.total_amount.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${badge.color}`}
                      >
                        {badge.text}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {new Date(order.created_at).toLocaleDateString(
                        "id-ID",
                        { day: "numeric", month: "short" }
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
