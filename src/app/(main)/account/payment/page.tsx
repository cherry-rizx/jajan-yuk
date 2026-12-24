"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, QrCode, Smartphone } from "lucide-react";

export default function PaymentPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">Metode Pembayaran</h1>
      </div>

      <div className="px-4 py-6">
        {/* QRIS Info */}
        <div className="mb-6 rounded-xl border border-border p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-light">
              <QrCode size={24} className="text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-secondary">
                QRIS (Quick Response Code)
              </h3>
              <p className="text-xs text-muted">Metode pembayaran utama</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-muted">
            Jajan Yuk menggunakan pembayaran QRIS langsung ke penjual. Saat
            checkout, scan QRIS toko lalu upload bukti pembayaran.
          </p>
        </div>

        {/* Supported Apps */}
        <h3 className="mb-3 text-sm font-semibold text-secondary">
          Aplikasi yang Didukung
        </h3>
        <div className="flex flex-col gap-3">
          {[
            { name: "GoPay", desc: "Gojek" },
            { name: "OVO", desc: "OVO Indonesia" },
            { name: "DANA", desc: "DANA Indonesia" },
            { name: "ShopeePay", desc: "Shopee" },
            { name: "LinkAja", desc: "LinkAja" },
            { name: "Mobile Banking", desc: "Semua bank yang mendukung QRIS" },
          ].map((app) => (
            <div
              key={app.name}
              className="flex items-center gap-3 rounded-xl border border-border px-4 py-3"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100">
                <Smartphone size={18} className="text-muted" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary">{app.name}</p>
                <p className="text-xs text-muted">{app.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* How to pay */}
        <div className="mt-6 rounded-xl bg-primary-light p-4">
          <h3 className="mb-3 text-sm font-semibold text-secondary">
            Cara Pembayaran
          </h3>
          <ol className="flex flex-col gap-2 text-sm text-muted">
            <li className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                1
              </span>
              Pilih produk dan lanjutkan ke checkout
            </li>
            <li className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                2
              </span>
              Tampilkan QRIS toko dan scan dengan e-wallet kamu
            </li>
            <li className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                3
              </span>
              Bayar sesuai total dan screenshot bukti pembayaran
            </li>
            <li className="flex gap-2">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                4
              </span>
              Upload bukti pembayaran di halaman checkout
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
