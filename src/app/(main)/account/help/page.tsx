"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Mail,
  Phone,
} from "lucide-react";

const faqs = [
  {
    q: "Bagaimana cara memesan?",
    a: "Pilih produk dari beranda atau halaman jelajah, tambahkan ke keranjang, lalu lanjutkan ke checkout. Scan QRIS toko untuk pembayaran dan upload bukti bayar.",
  },
  {
    q: "Apa itu QRIS dan bagaimana cara bayar?",
    a: "QRIS adalah kode QR standar Bank Indonesia yang bisa di-scan dengan semua e-wallet (GoPay, OVO, DANA, ShopeePay, LinkAja) dan mobile banking. Saat checkout, tampilkan QRIS toko dan scan dengan aplikasi pembayaran kamu.",
  },
  {
    q: "Berapa lama pesanan diproses?",
    a: "Setelah pembayaran dikonfirmasi oleh penjual, pesanan akan diproses. Waktu pembuatan tergantung pada produk dan penjual. Kamu akan mendapat notifikasi saat pesanan siap diambil.",
  },
  {
    q: "Bagaimana jika pembayaran saya tidak dikonfirmasi?",
    a: "Jika penjual belum mengkonfirmasi dalam 24 jam, hubungi penjual melalui detail pesanan atau hubungi admin melalui halaman bantuan.",
  },
  {
    q: "Apa itu Poin Jajan?",
    a: "Poin Jajan adalah program loyalitas yang memberikan poin setiap kali kamu bertransaksi. Poin dapat dikumpulkan dan ditukarkan dengan diskon atau voucher.",
  },
  {
    q: "Bagaimana cara menjadi penjual?",
    a: "Daftar akun terlebih dahulu, kemudian ajukan pendaftaran sebagai penjual melalui halaman akun. Admin akan memverifikasi dan mengaktifkan toko kamu setelah berlangganan.",
  },
];

export default function HelpPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">
          Bantuan & Pusat Layanan
        </h1>
      </div>

      <div className="px-4 py-6">
        {/* Contact */}
        <h2 className="mb-3 text-sm font-semibold text-secondary">
          Hubungi Kami
        </h2>
        <div className="mb-6 flex flex-col gap-3">
          <a
            href="mailto:support@jajanyuk.id"
            className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 hover:bg-gray-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light">
              <Mail size={18} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary">Email</p>
              <p className="text-xs text-muted">support@jajanyuk.id</p>
            </div>
          </a>
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 hover:bg-gray-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-100">
              <MessageCircle size={18} className="text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary">WhatsApp</p>
              <p className="text-xs text-muted">+62 812-3456-7890</p>
            </div>
          </a>
          <a
            href="tel:+6281234567890"
            className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 hover:bg-gray-50"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">
              <Phone size={18} className="text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-secondary">Telepon</p>
              <p className="text-xs text-muted">+62 812-3456-7890</p>
            </div>
          </a>
        </div>

        {/* FAQ */}
        <h2 className="mb-3 text-sm font-semibold text-secondary">
          Pertanyaan Umum (FAQ)
        </h2>
        <div className="overflow-hidden rounded-xl border border-border">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className={i < faqs.length - 1 ? "border-b border-border" : ""}
            >
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-left"
              >
                <span className="flex-1 pr-3 text-sm font-medium text-secondary">
                  {faq.q}
                </span>
                {openFaq === i ? (
                  <ChevronUp size={16} className="shrink-0 text-muted" />
                ) : (
                  <ChevronDown size={16} className="shrink-0 text-muted" />
                )}
              </button>
              {openFaq === i && (
                <div className="border-t border-border bg-gray-50 px-4 py-3">
                  <p className="text-sm leading-relaxed text-muted">{faq.a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
