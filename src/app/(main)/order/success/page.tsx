"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, FileText, Home } from "lucide-react";

export default function OrderSuccessPage() {
  const searchParams = useSearchParams();
  const orderIds = searchParams.get("ids")?.split(",") || [];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="flex w-full max-w-[393px] flex-col items-center text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <CheckCircle size={48} className="text-success" />
        </div>

        <h1 className="mb-2 text-2xl font-bold text-secondary">
          Pesanan Berhasil!
        </h1>
        <p className="mb-2 text-sm leading-relaxed text-muted">
          Pesanan kamu sedang menunggu konfirmasi dari penjual. Kamu akan
          mendapat notifikasi saat pesanan dikonfirmasi.
        </p>

        {orderIds.length > 0 && (
          <p className="mb-8 text-xs text-muted">
            {orderIds.length} pesanan dibuat
          </p>
        )}

        <div className="w-full rounded-2xl bg-white p-6 shadow-sm">
          <h3 className="mb-3 text-sm font-semibold text-secondary">
            Langkah selanjutnya
          </h3>
          <ul className="flex flex-col gap-3 text-left text-sm text-muted">
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
                1
              </span>
              Penjual akan memverifikasi pembayaran kamu
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
                2
              </span>
              Pesanan diproses setelah pembayaran dikonfirmasi
            </li>
            <li className="flex gap-3">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
                3
              </span>
              Ambil pesanan saat statusnya "Siap"
            </li>
          </ul>
        </div>

        <div className="mt-6 flex w-full gap-3">
          <Link
            href="/account/orders"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-border py-3.5 text-sm font-semibold text-secondary hover:bg-gray-50"
          >
            <FileText size={16} />
            Lihat Pesanan
          </Link>
          <Link
            href="/beranda"
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Home size={16} />
            Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
