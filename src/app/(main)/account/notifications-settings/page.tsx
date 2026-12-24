"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface NotifSetting {
  key: string;
  label: string;
  desc: string;
  enabled: boolean;
}

export default function NotificationsSettingsPage() {
  const router = useRouter();

  const [settings, setSettings] = useState<NotifSetting[]>([
    {
      key: "order_updates",
      label: "Update Pesanan",
      desc: "Notifikasi saat status pesanan berubah",
      enabled: true,
    },
    {
      key: "promotions",
      label: "Promo & Diskon",
      desc: "Penawaran spesial dan promo terbaru",
      enabled: true,
    },
    {
      key: "loyalty",
      label: "Poin Jajan",
      desc: "Info perolehan dan penggunaan poin",
      enabled: true,
    },
    {
      key: "new_products",
      label: "Produk Baru",
      desc: "Notifikasi saat ada produk baru dari toko favorit",
      enabled: false,
    },
    {
      key: "reminders",
      label: "Pengingat",
      desc: "Pengingat keranjang dan rekomendasi",
      enabled: false,
    },
  ]);

  function toggleSetting(key: string) {
    setSettings((prev) =>
      prev.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s))
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 pb-4 pt-12">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">
          Pengaturan Notifikasi
        </h1>
      </div>

      <div className="px-4 py-6">
        <p className="mb-4 text-sm text-muted">
          Kelola notifikasi yang ingin kamu terima
        </p>

        <div className="overflow-hidden rounded-xl border border-border">
          {settings.map((setting, i) => (
            <div
              key={setting.key}
              className={`flex items-center justify-between px-4 py-4 ${
                i < settings.length - 1 ? "border-b border-border" : ""
              }`}
            >
              <div className="flex-1 pr-4">
                <p className="text-sm font-medium text-secondary">
                  {setting.label}
                </p>
                <p className="mt-0.5 text-xs text-muted">{setting.desc}</p>
              </div>
              <button
                onClick={() => toggleSetting(setting.key)}
                className={`relative h-7 w-12 rounded-full transition-colors ${
                  setting.enabled ? "bg-primary" : "bg-gray-200"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    setting.enabled ? "translate-x-5" : "translate-x-0.5"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
