"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Order, OrderItem, Store, Profile } from "@/types/database";

type OrderDetail = Order & {
  profiles: Pick<Profile, "full_name" | "phone"> | null;
  stores: Pick<Store, "name"> | null;
  order_items: OrderItem[];
};

const statusLabel: Record<string, { text: string; color: string }> = {
  pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" },
  confirmed: { text: "Dikonfirmasi", color: "bg-blue-100 text-blue-700" },
  processing: { text: "Diproses", color: "bg-orange-100 text-primary" },
  ready: { text: "Siap Diambil", color: "bg-green-100 text-green-700" },
  completed: { text: "Selesai", color: "bg-gray-100 text-muted" },
  cancelled: { text: "Dibatalkan", color: "bg-red-100 text-danger" },
};

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [showProof, setShowProof] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [params.id]);

  async function loadOrder() {
    const { data } = await supabase
      .from("orders")
      .select(
        "*, profiles:buyer_id(full_name, phone), stores:store_id(name), order_items(*)"
      )
      .eq("id", params.id)
      .single();

    if (data) {
      const orderData = data as unknown as OrderDetail;
      setOrder(orderData);

      if (orderData.payment_proof) {
        const { data: urlData } = await supabase.storage
          .from("payment-proofs")
          .createSignedUrl(orderData.payment_proof, 3600);
        if (urlData) setProofUrl(urlData.signedUrl);
      }
    }
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-sm text-muted">Pesanan tidak ditemukan</p>
        <button
          onClick={() => router.back()}
          className="text-sm font-medium text-primary"
        >
          Kembali
        </button>
      </div>
    );
  }

  const badge = statusLabel[order.status] || statusLabel.pending;
  const paymentBadge =
    order.payment_status === "confirmed"
      ? { text: "Dikonfirmasi", color: "bg-green-100 text-green-700" }
      : order.payment_status === "failed"
        ? { text: "Gagal", color: "bg-red-100 text-danger" }
        : { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" };

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-secondary">Detail Pesanan</h1>
          <p className="text-xs text-muted">{order.order_number}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* Status */}
        <div className="flex gap-3 rounded-xl border border-border bg-white p-4">
          <div>
            <p className="mb-1 text-xs text-muted">Status Pesanan</p>
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${badge.color}`}
            >
              {badge.text}
            </span>
          </div>
          <div>
            <p className="mb-1 text-xs text-muted">Status Bayar</p>
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${paymentBadge.color}`}
            >
              {paymentBadge.text}
            </span>
          </div>
        </div>

        {/* Buyer & Store */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="mb-1 text-xs text-muted">Pembeli</p>
            <p className="text-sm font-medium text-secondary">
              {order.profiles?.full_name || "—"}
            </p>
            {order.profiles?.phone && (
              <p className="text-xs text-muted">{order.profiles.phone}</p>
            )}
          </div>
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="mb-1 text-xs text-muted">Toko</p>
            <p className="text-sm font-medium text-secondary">
              {order.stores?.name || "—"}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-secondary">
            Item Pesanan
          </h2>
          {order.order_items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between border-b border-border py-2 last:border-0"
            >
              <div>
                <p className="text-sm text-secondary">{item.product_name}</p>
                <p className="text-xs text-muted">
                  {item.quantity}x Rp{item.product_price.toLocaleString("id-ID")}
                </p>
              </div>
              <p className="text-sm font-medium text-secondary">
                Rp{item.subtotal.toLocaleString("id-ID")}
              </p>
            </div>
          ))}
          <div className="mt-3 flex justify-between border-t border-border pt-3">
            <span className="text-sm font-medium text-muted">Total</span>
            <span className="text-base font-bold text-primary">
              Rp{order.total_amount.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="rounded-xl border border-border bg-white p-4">
            <p className="mb-1 text-xs text-muted">Catatan Pembeli</p>
            <p className="text-sm text-secondary">{order.notes}</p>
          </div>
        )}

        {/* Payment Proof */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-secondary">
            Bukti Pembayaran
          </h2>
          {proofUrl ? (
            <>
              <button
                onClick={() => setShowProof(!showProof)}
                className="mb-3 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-primary hover:bg-gray-100"
              >
                <ImageIcon size={14} />
                {showProof ? "Sembunyikan" : "Lihat Bukti Bayar"}
              </button>
              {showProof && (
                <img
                  src={proofUrl}
                  alt="Bukti bayar"
                  className="max-h-72 rounded-lg border border-border"
                />
              )}
            </>
          ) : (
            <p className="text-xs text-muted">Bukti belum diupload</p>
          )}
        </div>

        {/* Meta */}
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted">Tanggal Pesan</span>
            <span className="font-medium text-secondary">
              {new Date(order.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
