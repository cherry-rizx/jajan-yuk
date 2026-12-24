import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-primary-light px-4">
      <div className="flex w-full max-w-[393px] flex-col items-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">
          JY
        </div>
        <h1 className="mb-2 text-6xl font-bold text-primary">404</h1>
        <p className="mb-1 text-lg font-semibold text-secondary">
          Halaman Tidak Ditemukan
        </p>
        <p className="mb-8 text-sm text-muted">
          Halaman yang kamu cari tidak ada atau sudah dipindahkan
        </p>
        <Link
          href="/"
          className="rounded-xl bg-primary px-8 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Kembali ke Beranda
        </Link>
      </div>
    </div>
  );
}
