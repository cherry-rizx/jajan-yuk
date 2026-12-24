"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function TermsPage() {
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

      <h1 className="mb-6 text-2xl font-bold text-secondary">
        Syarat & Ketentuan
      </h1>

      <div className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            1. Ketentuan Umum
          </h2>
          <p>
            Dengan menggunakan platform Jajan Yuk, Anda menyetujui semua syarat
            dan ketentuan yang berlaku. Jajan Yuk adalah marketplace jajanan
            kampus yang menghubungkan pembeli (mahasiswa) dengan penjual
            (mahasiswa/vendor kampus).
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            2. Akun Pengguna
          </h2>
          <p>
            Pengguna wajib mendaftar menggunakan data yang valid, termasuk NIM
            dan foto KTM untuk verifikasi status mahasiswa. Akun yang terdeteksi
            menggunakan data palsu akan dinonaktifkan tanpa pemberitahuan.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            3. Transaksi & Pembayaran
          </h2>
          <p>
            Pembayaran dilakukan langsung dari pembeli ke penjual melalui QRIS
            statis milik penjual. Jajan Yuk tidak memproses atau menyimpan dana
            transaksi. Pembeli wajib mengupload bukti pembayaran yang valid.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            4. Penjual & Langganan
          </h2>
          <p>
            Penjual dikenakan biaya langganan sebesar Rp60.000/bulan yang
            mencakup biaya platform dan biaya admin. Langganan harus aktif agar
            toko dapat beroperasi. Penjual bertanggung jawab penuh atas kualitas
            produk yang dijual.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            5. Produk & Layanan
          </h2>
          <p>
            Produk yang dijual harus berupa makanan, minuman, atau camilan yang
            layak dikonsumsi. Produk terlarang, mengandung bahan berbahaya, atau
            melanggar hukum tidak diperbolehkan. Admin berhak menghapus produk
            yang melanggar ketentuan.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            6. Pembatalan & Pengembalian
          </h2>
          <p>
            Pembatalan pesanan hanya dapat dilakukan sebelum pesanan dikonfirmasi
            oleh penjual. Pengembalian dana ditangani langsung antara pembeli dan
            penjual karena pembayaran bersifat peer-to-peer melalui QRIS.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            7. Pelanggaran
          </h2>
          <p>
            Jajan Yuk berhak menangguhkan atau menghapus akun yang melanggar
            syarat dan ketentuan, termasuk namun tidak terbatas pada: penipuan,
            penggunaan data palsu, penjualan produk terlarang, atau perilaku
            yang merugikan pengguna lain.
          </p>
        </section>

        <p className="border-t border-border pt-4 text-xs text-muted/60">
          Terakhir diperbarui: Desember 2026
        </p>
      </div>
    </div>
  );
}
