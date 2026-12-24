"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Store, Package, CreditCard, TrendingUp, ArrowLeft, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const benefits = [
  {
    icon: Store,
    title: "Buka Toko Online",
    desc: "Jual jajanan kampusmu ke sesama mahasiswa",
  },
  {
    icon: Package,
    title: "Kelola Produk Mudah",
    desc: "Tambah, edit, dan atur ketersediaan produk",
  },
  {
    icon: CreditCard,
    title: "Pembayaran QRIS",
    desc: "Terima pembayaran langsung via QRIS statis",
  },
  {
    icon: TrendingUp,
    title: "Dashboard Penjualan",
    desc: "Pantau pesanan dan pendapatan secara real-time",
  },
];

export default function BecomeSellerPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleBecomeSeller() {
    setLoading(true);
    setError("");

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ role: "seller" })
      .eq("id", user.id);

    if (updateError) {
      setError("Gagal mendaftar sebagai penjual: " + updateError.message);
      setLoading(false);
      return;
    }

    router.push("/seller");
    router.refresh();
  }

  return (
    <div className="flex flex-col pb-8">
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => router.back()} className="text-secondary">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-secondary">Jadi Penjual</h1>
      </div>

      {/* Hero */}
      <div className="mb-6 rounded-2xl bg-gradient-to-br from-primary to-orange-400 p-6 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
          <Store size={32} className="text-white" />
        </div>
        <h2 className="mb-1 text-xl font-bold text-white">
          Mulai Berjualan di Jajan Yuk
        </h2>
        <p className="text-sm text-white/80">
          Buka toko online kamu dan jangkau mahasiswa di kampusmu
        </p>
      </div>

      {/* Benefits */}
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-semibold text-secondary">
          Keuntungan Menjadi Penjual
        </h3>
        <div className="flex flex-col gap-3">
          {benefits.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-start gap-3 rounded-xl border border-border p-4"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  <Icon size={20} className="text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-secondary">{item.title}</p>
                  <p className="text-xs text-muted">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subscription Info */}
      <div className="mb-6 rounded-xl bg-primary-light p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            <CreditCard size={16} className="text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-secondary">
              Biaya Langganan
            </p>
            <p className="text-xs text-muted">
              Rp60.000/bulan — sudah termasuk biaya admin per transaksi
            </p>
          </div>
        </div>
      </div>

      {/* Checklist */}
      <div className="mb-6">
        <h3 className="mb-3 text-sm font-semibold text-secondary">
          Syarat Menjadi Penjual
        </h3>
        <div className="flex flex-col gap-2">
          {[
            "Akun terverifikasi sebagai mahasiswa",
            "Memiliki QRIS untuk menerima pembayaran",
            "Menyetujui syarat & ketentuan penjual",
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <Check size={16} className="text-success" />
              <span className="text-sm text-secondary">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* CTA */}
      <button
        onClick={handleBecomeSeller}
        disabled={loading}
        className="w-full rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
      >
        {loading ? "Memproses..." : "Daftar Sebagai Penjual"}
      </button>
    </div>
  );
}
