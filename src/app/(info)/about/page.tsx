"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="px-4 py-6">
      <button
        onClick={() => router.back()}
        className="mb-4 flex items-center gap-2 text-sm text-muted hover:text-secondary"
      >
        <ArrowLeft size={18} />
        Kembali
      </button>

      {/* Logo */}
      <div className="mb-8 flex flex-col items-center">
        <div className="mb-3 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">
          JY
        </div>
        <h1 className="text-2xl font-bold text-secondary">Jajan Yuk</h1>
        <p className="mt-1 text-sm text-muted">Marketplace Jajanan Kampus</p>
      </div>

      <div className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            Tentang Kami
          </h2>
          <p>
            Jajan Yuk adalah platform marketplace yang menghubungkan mahasiswa
            dengan penjual jajanan di lingkungan kampus. Kami hadir untuk
            memudahkan mahasiswa menemukan dan memesan makanan, minuman, dan
            camilan favorit mereka tanpa harus antre.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            Misi Kami
          </h2>
          <ul className="list-inside list-disc space-y-1">
            <li>
              Membantu mahasiswa menemukan jajanan kampus dengan mudah dan cepat
            </li>
            <li>
              Memberdayakan sesama mahasiswa untuk berjualan dan mendapatkan
              penghasilan tambahan
            </li>
            <li>
              Menciptakan ekosistem jual-beli yang aman dan terpercaya di
              lingkungan kampus
            </li>
          </ul>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            Cara Kerja
          </h2>
          <div className="space-y-3">
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                1
              </span>
              <div>
                <p className="font-medium text-secondary">Daftar & Verifikasi</p>
                <p className="text-xs">
                  Daftar dengan email dan verifikasi identitas mahasiswa via NIM
                  dan KTM
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                2
              </span>
              <div>
                <p className="font-medium text-secondary">Jelajah & Pesan</p>
                <p className="text-xs">
                  Cari jajanan favoritmu, tambahkan ke keranjang, dan checkout
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                3
              </span>
              <div>
                <p className="font-medium text-secondary">Bayar via QRIS</p>
                <p className="text-xs">
                  Scan QRIS penjual, bayar langsung, dan upload bukti pembayaran
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                4
              </span>
              <div>
                <p className="font-medium text-secondary">Ambil Pesanan</p>
                <p className="text-xs">
                  Tunggu konfirmasi penjual dan ambil pesananmu saat siap
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-border p-4 text-center">
          <p className="mb-2 text-sm font-medium text-secondary">
            Mau jadi penjual?
          </p>
          <p className="mb-3 text-xs text-muted">
            Mulai jualan di kampus dengan berlangganan Rp60.000/bulan
          </p>
          <Link
            href="/register"
            className="inline-block rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-white"
          >
            Daftar Sekarang
          </Link>
        </section>

        <p className="border-t border-border pt-4 text-center text-xs text-muted/60">
          Jajan Yuk v1.0 — 2026
        </p>
      </div>
    </div>
  );
}
