"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function PrivacyPage() {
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
        Kebijakan Privasi
      </h1>

      <div className="flex flex-col gap-6 text-sm leading-relaxed text-muted">
        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            1. Data yang Kami Kumpulkan
          </h2>
          <p>
            Kami mengumpulkan data yang Anda berikan saat mendaftar: nama
            lengkap, email, NIM, dan foto KTM. Selain itu, kami mencatat data
            transaksi (pesanan, bukti pembayaran) dan data aktivitas (produk
            yang dilihat, pencarian).
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            2. Penggunaan Data
          </h2>
          <p>
            Data digunakan untuk: verifikasi identitas mahasiswa, memproses
            pesanan, komunikasi terkait layanan, dan peningkatan pengalaman
            pengguna. Kami tidak menjual data pribadi Anda kepada pihak ketiga.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            3. Penyimpanan Data
          </h2>
          <p>
            Data disimpan secara aman menggunakan enkripsi pada server yang
            dilindungi. Foto KTM hanya dapat diakses oleh admin untuk proses
            verifikasi. Bukti pembayaran hanya dapat diakses oleh penjual terkait
            dan admin.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            4. Hak Pengguna
          </h2>
          <p>
            Anda berhak untuk: mengakses data pribadi Anda, memperbarui data
            yang tidak akurat, dan meminta penghapusan akun beserta data terkait.
            Permintaan dapat diajukan melalui halaman pengaturan akun.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            5. Keamanan
          </h2>
          <p>
            Kami menerapkan langkah keamanan teknis dan organisasi yang wajar
            untuk melindungi data Anda. Kata sandi disimpan dalam bentuk hash
            dan tidak pernah disimpan sebagai teks biasa. Akses ke data dibatasi
            sesuai peran pengguna.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-base font-semibold text-secondary">
            6. Perubahan Kebijakan
          </h2>
          <p>
            Kami dapat memperbarui kebijakan privasi ini sewaktu-waktu. Perubahan
            material akan diberitahukan melalui notifikasi di platform. Dengan
            terus menggunakan layanan setelah perubahan, Anda dianggap menerima
            kebijakan yang diperbarui.
          </p>
        </section>

        <p className="border-t border-border pt-4 text-xs text-muted/60">
          Terakhir diperbarui: Desember 2026
        </p>
      </div>
    </div>
  );
}
