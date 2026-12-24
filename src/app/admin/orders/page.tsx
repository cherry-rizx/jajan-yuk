"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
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
  const router = useRouter();
  const supabase = createClient();
  const [orders, setOrders] = useState<OrderAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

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

  const filtered = orders.filter((o) => {
    const matchStatus = statusFilter === "all" || o.status === statusFilter;
    const matchSearch =
      !search ||
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.profiles.full_name.toLowerCase().includes(search.toLowerCase()) ||
      o.stores.name.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-secondary">Semua Pesanan</h1>

      {/* Search & Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-white px-3 py-2">
          <Search size={16} className="text-muted" />
          <input
            type="text"
            placeholder="Cari order, pembeli, toko..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 text-sm placeholder:text-muted/60 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-border bg-white px-3 py-2 text-sm text-secondary focus:outline-none"
        >
          <option value="all">Semua Status</option>
          <option value="pending">Menunggu</option>
          <option value="confirmed">Dikonfirmasi</option>
          <option value="processing">Diproses</option>
          <option value="ready">Siap</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Batal</option>
        </select>
      </div>

      {filtered.length === 0 ? (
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
              {filtered.map((order) => {
                const badge =
                  statusLabel[order.status] || statusLabel.pending;
                return (
                  <tr
                    key={order.id}
                    onClick={() => router.push(`/admin/orders/${order.id}`)}
                    className="cursor-pointer border-b border-border last:border-0 hover:bg-gray-50"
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
