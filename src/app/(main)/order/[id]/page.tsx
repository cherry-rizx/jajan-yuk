"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Clock, CheckCircle, XCircle, Package, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ConfirmDialog from "@/components/confirm-dialog";
import type { Order, OrderItem, Store, Review } from "@/types/database";

type OrderDetail = Order & {
  store: Pick<Store, "name">;
  order_items: OrderItem[];
};

const statusSteps = [
  { key: "pending", label: "Menunggu Konfirmasi", icon: Clock },
  { key: "confirmed", label: "Dikonfirmasi", icon: CheckCircle },
  { key: "processing", label: "Diproses", icon: Package },
  { key: "ready", label: "Siap Diambil", icon: CheckCircle },
  { key: "completed", label: "Selesai", icon: CheckCircle },
] as const;

const statusIndex: Record<string, number> = {
  pending: 0,
  confirmed: 1,
  processing: 2,
  ready: 3,
  completed: 4,
};

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [existingReview, setExistingReview] = useState<Review | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => {
    loadOrder();

    const channel = supabase
      .channel(`order-${params.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${params.id}`,
        },
        (payload) => {
          setOrder((prev) =>
            prev ? { ...prev, ...payload.new } : prev
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params.id]);

  async function loadOrder() {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data } = await supabase
      .from("orders")
      .select("*, store:stores(name), order_items(*)")
      .eq("id", params.id)
      .single();

    if (data) setOrder(data as unknown as OrderDetail);

    if (user) {
      const { data: review } = await supabase
        .from("reviews")
        .select("*")
        .eq("order_id", params.id as string)
        .eq("user_id", user.id)
        .maybeSingle();
      if (review) setExistingReview(review);
    }

    setLoading(false);
  }

  async function cancelOrder() {
    if (!order) return;
    setCancelling(true);
    await supabase
      .from("orders")
      .update({ status: "cancelled" })
      .eq("id", order.id);
    setOrder((prev) => (prev ? { ...prev, status: "cancelled" } : prev));
    setCancelling(false);
  }

  async function submitReview() {
    if (!order) return;
    setSubmittingReview(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("reviews")
      .insert({
        user_id: user.id,
        store_id: order.store_id,
        order_id: order.id,
        rating: reviewRating,
        comment: reviewComment || null,
      })
      .select()
      .single();

    if (!error && data) {
      setExistingReview(data);
      setShowReview(false);
    }
    setSubmittingReview(false);
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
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

  const currentStep = statusIndex[order.status] ?? 0;
  const isCancelled = order.status === "cancelled";

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-secondary">Detail Pesanan</h1>
          <p className="text-xs text-muted">{order.order_number}</p>
        </div>
      </div>

      <div className="flex-1 px-4 py-4">
        {/* Status Tracker */}
        {isCancelled ? (
          <div className="mb-6 flex items-center gap-3 rounded-xl bg-red-50 p-4">
            <XCircle size={24} className="text-danger" />
            <div>
              <p className="text-sm font-semibold text-danger">
                Pesanan Dibatalkan
              </p>
              <p className="text-xs text-muted">
                Pesanan ini telah dibatalkan
              </p>
            </div>
          </div>
        ) : (
          <div className="mb-6 rounded-xl border border-border p-4">
            <h2 className="mb-4 text-sm font-semibold text-secondary">
              Status Pesanan
            </h2>
            <div className="flex flex-col gap-1">
              {statusSteps.map((step, i) => {
                const Icon = step.icon;
                const isDone = i <= currentStep;
                const isCurrent = i === currentStep;

                return (
                  <div key={step.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-8 w-8 items-center justify-center rounded-full ${
                          isDone
                            ? "bg-primary text-white"
                            : "bg-gray-100 text-muted"
                        }`}
                      >
                        <Icon size={14} />
                      </div>
                      {i < statusSteps.length - 1 && (
                        <div
                          className={`h-8 w-0.5 ${
                            i < currentStep ? "bg-primary" : "bg-gray-200"
                          }`}
                        />
                      )}
                    </div>
                    <div className="pb-4">
                      <p
                        className={`text-sm font-medium ${
                          isCurrent ? "text-primary" : isDone ? "text-secondary" : "text-muted"
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Store */}
        <div className="mb-4 rounded-xl border border-border p-4">
          <p className="mb-1 text-xs text-muted">Toko</p>
          <p className="text-sm font-semibold text-secondary">
            {order.store.name}
          </p>
        </div>

        {/* Items */}
        <div className="mb-4 rounded-xl border border-border p-4">
          <p className="mb-3 text-xs font-semibold text-muted">Item Pesanan</p>
          {order.order_items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between border-b border-border py-2 last:border-0"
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
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-sm font-medium text-muted">Total</span>
            <span className="text-base font-bold text-primary">
              Rp{order.total_amount.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Notes */}
        {order.notes && (
          <div className="mb-4 rounded-xl border border-border p-4">
            <p className="mb-1 text-xs text-muted">Catatan</p>
            <p className="text-sm text-secondary">{order.notes}</p>
          </div>
        )}

        {/* Payment Status */}
        <div className="mb-4 rounded-xl border border-border p-4">
          <p className="mb-1 text-xs text-muted">Status Pembayaran</p>
          <span
            className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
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
                ? "Gagal"
                : "Menunggu Konfirmasi"}
          </span>
        </div>

        {/* Order Date */}
        <div className="rounded-xl border border-border p-4">
          <p className="mb-1 text-xs text-muted">Tanggal Pesanan</p>
          <p className="text-sm font-medium text-secondary">
            {new Date(order.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        {/* Cancel button for pending orders */}
        {order.status === "pending" && (
          <button
            onClick={() => setShowCancelConfirm(true)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-danger py-3 text-sm font-semibold text-danger hover:bg-red-50"
          >
            <XCircle size={16} />
            Batalkan Pesanan
          </button>
        )}

        <ConfirmDialog
          open={showCancelConfirm}
          title="Batalkan Pesanan?"
          message="Pesanan yang sudah dibatalkan tidak dapat dikembalikan. Lanjutkan pembatalan?"
          confirmLabel="Ya, Batalkan"
          variant="danger"
          loading={cancelling}
          onConfirm={async () => {
            await cancelOrder();
            setShowCancelConfirm(false);
          }}
          onCancel={() => setShowCancelConfirm(false)}
        />

        {/* Review Section for completed orders */}
        {order.status === "completed" && (
          <div className="mt-4">
            <div className="mb-3 rounded-xl bg-primary-light p-4">
              <p className="mb-1 text-sm font-semibold text-secondary">
                Pesanan Selesai!
              </p>
              <p className="text-xs text-muted">
                Terima kasih sudah berbelanja. Poin Jajan kamu telah ditambahkan.
              </p>
            </div>

            {existingReview ? (
              <div className="rounded-xl border border-border p-4">
                <p className="mb-2 text-xs font-semibold text-muted">
                  Ulasan Kamu
                </p>
                <div className="mb-2 flex gap-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={18}
                      className={
                        s <= existingReview.rating
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-200"
                      }
                    />
                  ))}
                </div>
                {existingReview.comment && (
                  <p className="text-sm text-secondary">
                    {existingReview.comment}
                  </p>
                )}
              </div>
            ) : showReview ? (
              <div className="rounded-xl border border-border p-4">
                <p className="mb-3 text-sm font-semibold text-secondary">
                  Beri Ulasan
                </p>
                <div className="mb-3 flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setReviewRating(s)}
                      className="p-1"
                    >
                      <Star
                        size={28}
                        className={
                          s <= reviewRating
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-200"
                        }
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  placeholder="Tulis ulasan kamu (opsional)..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  className="mb-3 w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowReview(false)}
                    className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium text-muted"
                  >
                    Batal
                  </button>
                  <button
                    onClick={submitReview}
                    disabled={submittingReview}
                    className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {submittingReview ? "Mengirim..." : "Kirim Ulasan"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowReview(true)}
                className="w-full rounded-xl border-2 border-primary py-3 text-sm font-semibold text-primary hover:bg-primary-light"
              >
                Beri Ulasan
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
