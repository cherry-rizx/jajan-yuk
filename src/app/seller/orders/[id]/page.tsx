"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle, XCircle, Image as ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ConfirmDialog from "@/components/confirm-dialog";
import type { Order, OrderItem } from "@/types/database";

type OrderDetail = Order & {
  profiles: { full_name: string; phone: string | null } | null;
  order_items: OrderItem[];
};

const statusFlow: { key: string; label: string }[] = [
  { key: "pending", label: "Menunggu Konfirmasi" },
  { key: "confirmed", label: "Dikonfirmasi" },
  { key: "processing", label: "Sedang Diproses" },
  { key: "ready", label: "Siap Diambil" },
  { key: "completed", label: "Selesai" },
];

export default function SellerOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [showProof, setShowProof] = useState(false);
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);

  useEffect(() => {
    loadOrder();
  }, [params.id]);

  async function loadOrder() {
    const { data } = await supabase
      .from("orders")
      .select("*, profiles:buyer_id(full_name, phone), order_items(*)")
      .eq("id", params.id)
      .single();

    if (data) {
      const orderData = data as unknown as OrderDetail;
      setOrder(orderData);

      // Get payment proof URL
      if (orderData.payment_proof) {
        const { data: urlData } = await supabase.storage
          .from("payment-proofs")
          .createSignedUrl(orderData.payment_proof, 3600);
        if (urlData) setProofUrl(urlData.signedUrl);
      }
    }
    setLoading(false);
  }

  async function updateOrderStatus(newStatus: string) {
    if (!order) return;
    setUpdating(true);

    const updates: Record<string, string> = { status: newStatus };

    // Auto-confirm payment when order is confirmed
    if (newStatus === "confirmed" && order.payment_status === "pending") {
      updates.payment_status = "confirmed";
    }

    await supabase.from("orders").update(updates).eq("id", order.id);

    setOrder((prev) =>
      prev
        ? {
            ...prev,
            status: newStatus as Order["status"],
            payment_status: (updates.payment_status ||
              prev.payment_status) as Order["payment_status"],
          }
        : prev
    );
    setUpdating(false);
  }

  async function rejectPayment() {
    if (!order) return;
    setUpdating(true);

    await supabase
      .from("orders")
      .update({ payment_status: "failed", status: "cancelled" })
      .eq("id", order.id);

    setOrder((prev) =>
      prev
        ? { ...prev, payment_status: "failed", status: "cancelled" }
        : prev
    );
    setUpdating(false);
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

  const currentIndex = statusFlow.findIndex((s) => s.key === order.status);
  const nextStatus = statusFlow[currentIndex + 1];

  return (
    <div>
      {/* Header */}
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
        {/* Buyer Info */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h2 className="mb-2 text-sm font-semibold text-secondary">
            Info Pembeli
          </h2>
          <p className="text-sm text-secondary">
            {order.profiles?.full_name || "—"}
          </p>
          {order.profiles?.phone && (
            <p className="text-xs text-muted">{order.profiles.phone}</p>
          )}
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
                  {item.quantity}x Rp
                  {item.product_price.toLocaleString("id-ID")}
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
            <h2 className="mb-2 text-sm font-semibold text-secondary">
              Catatan Pembeli
            </h2>
            <p className="text-sm text-secondary">{order.notes}</p>
          </div>
        )}

        {/* Payment Proof */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h2 className="mb-3 text-sm font-semibold text-secondary">
            Bukti Pembayaran
          </h2>

          <div className="mb-3 flex items-center gap-2">
            <span className="text-xs text-muted">Status:</span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                order.payment_status === "confirmed"
                  ? "bg-green-100 text-green-700"
                  : order.payment_status === "failed"
                    ? "bg-red-100 text-danger"
                    : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {order.payment_status === "confirmed"
                ? "Dikonfirmasi"
                : order.payment_status === "failed"
                  ? "Ditolak"
                  : "Menunggu"}
            </span>
          </div>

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

          {/* Confirm / Reject Payment */}
          {order.payment_status === "pending" && (
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setShowRejectConfirm(true)}
                disabled={updating}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-danger py-2.5 text-xs font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
              >
                <XCircle size={14} />
                Tolak
              </button>
              <button
                onClick={() => updateOrderStatus("confirmed")}
                disabled={updating}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-success py-2.5 text-xs font-semibold text-white hover:bg-green-600 disabled:opacity-50"
              >
                <CheckCircle size={14} />
                Konfirmasi Bayar
              </button>
            </div>
          )}
        </div>

        {/* Update Status */}
        {order.status !== "cancelled" &&
          order.status !== "completed" &&
          order.payment_status === "confirmed" &&
          nextStatus && (
            <button
              onClick={() => updateOrderStatus(nextStatus.key)}
              disabled={updating}
              className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
            >
              {updating
                ? "Memproses..."
                : `Ubah Status → ${nextStatus.label}`}
            </button>
          )}
      </div>

      <ConfirmDialog
        open={showRejectConfirm}
        title="Tolak Pembayaran?"
        message="Pesanan akan dibatalkan dan pembeli akan diberitahu. Lanjutkan?"
        confirmLabel="Ya, Tolak"
        variant="danger"
        loading={updating}
        onConfirm={async () => {
          await rejectPayment();
          setShowRejectConfirm(false);
        }}
        onCancel={() => setShowRejectConfirm(false)}
      />
    </div>
  );
}
