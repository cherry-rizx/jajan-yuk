"use client";

import { useState, useEffect } from "react";
import { CreditCard, Upload, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SellerSubscription } from "@/types/database";

export default function SellerSubscriptionPage() {
  const supabase = createClient();

  const [subscription, setSubscription] = useState<SellerSubscription | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState("");

  const SUBSCRIPTION_PRICE = 60000;

  useEffect(() => {
    loadSubscription();
  }, []);

  async function loadSubscription() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("seller_subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (data) setSubscription(data);
    setLoading(false);
  }

  function handleProofChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5MB");
      return;
    }
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
    setError("");
  }

  async function handleSubscribe() {
    if (!proofFile) {
      setError("Upload bukti pembayaran terlebih dahulu");
      return;
    }

    setSubmitting(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Upload proof
    const ext = proofFile.name.split(".").pop();
    const path = `subscriptions/${user.id}/${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("documents")
      .upload(path, proofFile);

    if (uploadErr) {
      setError("Gagal upload bukti: " + uploadErr.message);
      setSubmitting(false);
      return;
    }

    // Create subscription
    const { data, error: insertErr } = await supabase
      .from("seller_subscriptions")
      .insert({
        user_id: user.id,
        plan_name: "Bulanan",
        price: SUBSCRIPTION_PRICE,
        payment_proof: path,
        status: "pending",
      })
      .select()
      .single();

    if (insertErr) {
      setError("Gagal membuat langganan: " + insertErr.message);
      setSubmitting(false);
      return;
    }

    setSubscription(data);
    setSuccess("Pembayaran langganan terkirim! Menunggu konfirmasi admin.");
    setProofFile(null);
    setProofPreview("");
    setSubmitting(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  const isActive = subscription?.status === "active";
  const isPending = subscription?.status === "pending";
  const isExpired =
    subscription?.status === "expired" ||
    (subscription?.expires_at &&
      new Date(subscription.expires_at) < new Date());

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">Langganan</h1>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Current Status */}
      {subscription && (
        <div
          className={`mb-6 flex items-center gap-3 rounded-xl p-4 ${
            isActive
              ? "bg-green-50 border border-green-200"
              : isPending
                ? "bg-yellow-50 border border-yellow-200"
                : "bg-red-50 border border-red-200"
          }`}
        >
          {isActive ? (
            <CheckCircle size={24} className="text-success" />
          ) : isPending ? (
            <Clock size={24} className="text-yellow-600" />
          ) : (
            <AlertCircle size={24} className="text-danger" />
          )}
          <div>
            <p
              className={`text-sm font-semibold ${
                isActive
                  ? "text-green-700"
                  : isPending
                    ? "text-yellow-700"
                    : "text-danger"
              }`}
            >
              {isActive
                ? "Langganan Aktif"
                : isPending
                  ? "Menunggu Konfirmasi Admin"
                  : "Langganan Expired"}
            </p>
            {isActive && subscription.expires_at && (
              <p className="text-xs text-muted">
                Berlaku hingga{" "}
                {new Date(subscription.expires_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Plan Card */}
      <div className="mb-6 rounded-xl border-2 border-primary bg-white p-6">
        <div className="mb-1 flex items-center gap-2">
          <CreditCard size={18} className="text-primary" />
          <h2 className="text-base font-bold text-secondary">Paket Bulanan</h2>
        </div>
        <p className="mb-4 text-3xl font-bold text-primary">
          Rp{SUBSCRIPTION_PRICE.toLocaleString("id-ID")}
          <span className="text-sm font-normal text-muted">/bulan</span>
        </p>

        <ul className="flex flex-col gap-2 text-sm text-muted">
          <li className="flex items-center gap-2">
            <CheckCircle size={14} className="text-success" />
            Akses jual di platform selama 30 hari
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle size={14} className="text-success" />
            Termasuk biaya admin harian
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle size={14} className="text-success" />
            Tidak ada potongan per transaksi
          </li>
          <li className="flex items-center gap-2">
            <CheckCircle size={14} className="text-success" />
            Produk unlimited
          </li>
        </ul>
      </div>

      {/* Subscribe / Renew */}
      {(!subscription || isExpired) && (
        <div className="rounded-xl border border-border bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-secondary">
            {isExpired ? "Perpanjang Langganan" : "Mulai Berlangganan"}
          </h3>

          <p className="mb-4 text-xs text-muted">
            Transfer Rp{SUBSCRIPTION_PRICE.toLocaleString("id-ID")} ke QRIS
            platform lalu upload bukti pembayaran.
          </p>

          {/* TODO: Show platform QRIS here */}
          <div className="mb-4 rounded-lg bg-gray-50 p-4 text-center">
            <QrCodePlaceholder />
            <p className="mt-2 text-xs text-muted">
              QRIS Platform Jajan Yuk
            </p>
          </div>

          {/* Upload proof */}
          {proofPreview ? (
            <div className="relative mb-4 rounded-lg border border-border p-2">
              <img
                src={proofPreview}
                alt="Bukti bayar"
                className="max-h-40 w-full rounded object-contain"
              />
              <button
                onClick={() => {
                  setProofFile(null);
                  setProofPreview("");
                }}
                className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow"
              >
                <span className="text-xs text-danger">✕</span>
              </button>
            </div>
          ) : (
            <label className="mb-4 flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border py-5 hover:border-primary hover:bg-primary-light">
              <Upload size={24} className="text-muted" />
              <span className="text-xs font-medium text-secondary">
                Upload Bukti Pembayaran
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleProofChange}
                className="hidden"
              />
            </label>
          )}

          <button
            onClick={handleSubscribe}
            disabled={submitting}
            className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            {submitting ? "Memproses..." : "Bayar & Berlangganan"}
          </button>
        </div>
      )}
    </div>
  );
}

function QrCodePlaceholder() {
  return (
    <div className="mx-auto flex h-40 w-40 items-center justify-center rounded-lg border-2 border-dashed border-muted/30">
      <CreditCard size={40} className="text-muted/30" />
    </div>
  );
}
