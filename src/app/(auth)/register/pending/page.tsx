import Link from "next/link";
import { Clock } from "lucide-react";

export default function PendingPage() {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange-100">
        <Clock size={48} className="text-primary" />
      </div>

      <h1 className="mb-2 text-2xl font-bold text-secondary">
        Menunggu Verifikasi
      </h1>
      <p className="mb-8 text-sm leading-relaxed text-muted">
        Akun kamu sedang dalam proses verifikasi oleh admin. Kami akan
        mengirimkan notifikasi setelah akun kamu diverifikasi.
      </p>

      <div className="w-full rounded-2xl bg-white p-6 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-secondary">
          Apa selanjutnya?
        </h3>
        <ul className="flex flex-col gap-3 text-left text-sm text-muted">
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
              1
            </span>
            Admin akan memeriksa foto KTM kamu
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
              2
            </span>
            Proses verifikasi biasanya 1x24 jam
          </li>
          <li className="flex gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-semibold text-primary">
              3
            </span>
            Setelah diverifikasi, kamu bisa mulai memesan
          </li>
        </ul>
      </div>

      <Link
        href="/login"
        className="mt-6 block w-full rounded-xl bg-primary py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
      >
        Kembali ke Halaman Masuk
      </Link>
    </div>
  );
}
