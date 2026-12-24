"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Store as StoreIcon, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CartItem, Product, Store } from "@/types/database";

type CartItemFull = CartItem & {
  product: Product & { store: Store };
};

type GroupedByStore = {
  store: Store;
  items: CartItemFull[];
  subtotal: number;
};

export default function CheckoutPage() {
  const router = useRouter();
  const supabase = createClient();

  const [grouped, setGrouped] = useState<GroupedByStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Payment proof per store
  const [paymentProofs, setPaymentProofs] = useState<
    Record<string, { file: File; preview: string }>
  >({});

  // Notes per store
  const [orderNotes, setOrderNotes] = useState<Record<string, string>>({});

  // Active store QRIS to show
  const [activeQris, setActiveQris] = useState<string | null>(null);

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    const { data } = await supabase
      .from("cart_items")
      .select("*, product:products(*, store:stores(*))")
      .order("created_at", { ascending: false });

    if (!data || data.length === 0) {
      router.push("/cart");
      return;
    }

    const cartItems = data as unknown as CartItemFull[];

    // Group by store
    const storeMap = new Map<string, GroupedByStore>();
    for (const item of cartItems) {
      const storeId = item.product.store.id;
      if (!storeMap.has(storeId)) {
        storeMap.set(storeId, {
          store: item.product.store,
          items: [],
          subtotal: 0,
        });
      }
      const group = storeMap.get(storeId)!;
      group.items.push(item);
      group.subtotal += item.product.price * item.quantity;
    }

    setGrouped(Array.from(storeMap.values()));
    setLoading(false);
  }

  function handleProofUpload(storeId: string, file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5MB");
      return;
    }
    setPaymentProofs((prev) => ({
      ...prev,
      [storeId]: { file, preview: URL.createObjectURL(file) },
    }));
    setError("");
  }

  function removeProof(storeId: string) {
    setPaymentProofs((prev) => {
      const next = { ...prev };
      if (next[storeId]) {
        URL.revokeObjectURL(next[storeId].preview);
        delete next[storeId];
      }
      return next;
    });
  }

  async function handleSubmitOrders() {
    setError("");

    // Validate all stores have payment proof
    const missingProof = grouped.filter((g) => !paymentProofs[g.store.id]);
    if (missingProof.length > 0) {
      setError(
        `Upload bukti pembayaran untuk: ${missingProof.map((g) => g.store.name).join(", ")}`
      );
      return;
    }

    setSubmitting(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const orderIds: string[] = [];

    for (const group of grouped) {
      // 1. Upload payment proof
      const proof = paymentProofs[group.store.id];
      const ext = proof.file.name.split(".").pop();
      const proofPath = `${user.id}/${Date.now()}-${group.store.id}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("payment-proofs")
        .upload(proofPath, proof.file);

      if (uploadErr) {
        setError("Gagal upload bukti: " + uploadErr.message);
        setSubmitting(false);
        return;
      }

      // 2. Create order
      const { data: order, error: orderErr } = await supabase
        .from("orders")
        .insert({
          buyer_id: user.id,
          store_id: group.store.id,
          total_amount: group.subtotal,
          payment_proof: proofPath,
          payment_status: "pending",
          status: "pending",
          notes: orderNotes[group.store.id]?.trim() || null,
        })
        .select("id")
        .single();

      if (orderErr || !order) {
        setError("Gagal membuat pesanan: " + (orderErr?.message || ""));
        setSubmitting(false);
        return;
      }

      orderIds.push(order.id);

      // 3. Create order items
      const orderItems = group.items.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        product_price: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
      }));

      const { error: itemsErr } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsErr) {
        setError("Gagal menyimpan item pesanan: " + itemsErr.message);
        setSubmitting(false);
        return;
      }

      // 4. Remove cart items for this store
      const cartItemIds = group.items.map((i) => i.id);
      await supabase.from("cart_items").delete().in("id", cartItemIds);
    }

    router.push(`/order/success?ids=${orderIds.join(",")}`);
  }

  const grandTotal = grouped.reduce((sum, g) => sum + g.subtotal, 0);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">Checkout</h1>
      </div>

      {error && (
        <div className="mx-4 mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Orders per store */}
      <div className="flex-1 px-4 py-4">
        <div className="flex flex-col gap-6">
          {grouped.map((group) => (
            <div
              key={group.store.id}
              className="rounded-xl border border-border"
            >
              {/* Store header */}
              <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                <StoreIcon size={16} className="text-primary" />
                <span className="text-sm font-semibold text-secondary">
                  {group.store.name}
                </span>
              </div>

              {/* Items */}
              <div className="px-4 py-3">
                {group.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex-1">
                      <p className="text-sm text-secondary">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted">
                        {item.quantity}x Rp
                        {item.product.price.toLocaleString("id-ID")}
                      </p>
                    </div>
                    <p className="text-sm font-medium text-secondary">
                      Rp
                      {(item.product.price * item.quantity).toLocaleString(
                        "id-ID"
                      )}
                    </p>
                  </div>
                ))}

                <div className="mt-2 flex items-center justify-between border-t border-border pt-3">
                  <span className="text-sm font-medium text-muted">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-primary">
                    Rp{group.subtotal.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div className="border-t border-border px-4 py-3">
                <label className="mb-1.5 block text-xs font-semibold text-secondary">
                  Catatan (opsional)
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Tanpa sambal, extra pedas..."
                  value={orderNotes[group.store.id] || ""}
                  onChange={(e) =>
                    setOrderNotes((prev) => ({
                      ...prev,
                      [group.store.id]: e.target.value,
                    }))
                  }
                  className="w-full rounded-lg border border-border px-3 py-2 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
                />
              </div>

              {/* QRIS Payment */}
              <div className="border-t border-border px-4 py-3">
                <p className="mb-2 text-xs font-semibold text-secondary">
                  Pembayaran QRIS
                </p>

                {/* Show QRIS */}
                {group.store.qris_url ? (
                  <button
                    onClick={() =>
                      setActiveQris(
                        activeQris === group.store.id
                          ? null
                          : group.store.id
                      )
                    }
                    className="mb-3 w-full rounded-lg bg-gray-50 py-2 text-xs font-medium text-primary hover:bg-gray-100"
                  >
                    {activeQris === group.store.id
                      ? "Sembunyikan QRIS"
                      : "Tampilkan QRIS Toko"}
                  </button>
                ) : (
                  <p className="mb-3 rounded-lg bg-yellow-50 px-3 py-2 text-xs text-yellow-700">
                    Toko belum menambahkan QRIS. Hubungi penjual untuk
                    informasi pembayaran.
                  </p>
                )}

                {activeQris === group.store.id && group.store.qris_url && (
                  <div className="mb-3 flex justify-center rounded-lg bg-white p-4">
                    <img
                      src={group.store.qris_url}
                      alt="QRIS"
                      className="max-h-64 rounded-lg"
                    />
                  </div>
                )}

                {/* Upload proof */}
                {paymentProofs[group.store.id] ? (
                  <div className="relative rounded-lg border border-border p-2">
                    <img
                      src={paymentProofs[group.store.id].preview}
                      alt="Bukti bayar"
                      className="max-h-40 w-full rounded object-contain"
                    />
                    <button
                      onClick={() => removeProof(group.store.id)}
                      className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow"
                    >
                      <X size={14} className="text-danger" />
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border py-5 hover:border-primary hover:bg-primary-light">
                    <Upload size={24} className="text-muted" />
                    <span className="text-xs font-medium text-secondary">
                      Upload Bukti Pembayaran
                    </span>
                    <span className="text-[10px] text-muted">
                      JPG, PNG — Maks. 5MB
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleProofUpload(group.store.id, f);
                      }}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom */}
      <div className="sticky bottom-0 border-t border-border bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted">Total Pembayaran</span>
          <span className="text-lg font-bold text-primary">
            Rp{grandTotal.toLocaleString("id-ID")}
          </span>
        </div>
        <button
          onClick={handleSubmitOrders}
          disabled={submitting}
          className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
        >
          {submitting ? "Memproses Pesanan..." : "Konfirmasi & Pesan"}
        </button>
      </div>
    </div>
  );
}
