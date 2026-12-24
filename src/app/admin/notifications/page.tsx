"use client";

import { useState, useEffect } from "react";
import { Send, Bell, Megaphone, Gift, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { NotificationType } from "@/types/database";

const typeOptions: { value: NotificationType; label: string; icon: typeof Bell }[] = [
  { value: "general", label: "Umum", icon: Bell },
  { value: "promo", label: "Promo", icon: Gift },
];

const targetOptions = [
  { value: "all", label: "Semua User" },
  { value: "buyer", label: "Buyer Saja" },
  { value: "seller", label: "Seller Saja" },
];

export default function AdminNotificationsPage() {
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState<NotificationType>("general");
  const [target, setTarget] = useState("all");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [history, setHistory] = useState<
    { title: string; message: string; type: string; created_at: string; count: number }[]
  >([]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    const { data } = await supabase
      .from("notifications")
      .select("title, message, type, created_at")
      .in("type", ["general", "promo"])
      .order("created_at", { ascending: false })
      .limit(50);

    if (data) {
      const grouped = new Map<string, { title: string; message: string; type: string; created_at: string; count: number }>();
      for (const n of data) {
        const key = `${n.title}|${n.created_at.slice(0, 16)}`;
        if (grouped.has(key)) {
          grouped.get(key)!.count++;
        } else {
          grouped.set(key, { ...n, count: 1 });
        }
      }
      setHistory(Array.from(grouped.values()));
    }
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    setError("");
    setSuccess("");
    setSending(true);

    let roleFilter = {};
    if (target === "buyer") roleFilter = { role: "buyer" };
    if (target === "seller") roleFilter = { role: "seller" };

    let query = supabase.from("profiles").select("id");
    if (target !== "all") {
      query = query.eq("role", target);
    }

    const { data: users, error: fetchErr } = await query;

    if (fetchErr || !users || users.length === 0) {
      setError("Tidak ada user yang ditemukan");
      setSending(false);
      return;
    }

    const notifications = users.map((u) => ({
      user_id: u.id,
      type,
      title: title.trim(),
      message: message.trim(),
    }));

    const { error: insertErr } = await supabase
      .from("notifications")
      .insert(notifications);

    if (insertErr) {
      setError("Gagal mengirim: " + insertErr.message);
      setSending(false);
      return;
    }

    setSuccess(`Notifikasi berhasil dikirim ke ${users.length} user`);
    setTitle("");
    setMessage("");
    setSending(false);
    loadHistory();
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">
        Broadcast Notifikasi
      </h1>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSend} className="mb-8">
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-4 flex items-center gap-2">
            <Megaphone size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-secondary">
              Kirim Notifikasi
            </h2>
          </div>

          {/* Type */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-medium text-secondary">
              Tipe
            </label>
            <div className="flex gap-2">
              {typeOptions.map((opt) => {
                const Icon = opt.icon;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setType(opt.value)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-medium ${
                      type === opt.value
                        ? "bg-primary text-white"
                        : "border border-border text-secondary hover:bg-gray-50"
                    }`}
                  >
                    <Icon size={14} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Target */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-medium text-secondary">
              Target
            </label>
            <div className="flex gap-2">
              {targetOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTarget(opt.value)}
                  className={`flex-1 rounded-lg py-2.5 text-xs font-medium ${
                    target === opt.value
                      ? "bg-primary text-white"
                      : "border border-border text-secondary hover:bg-gray-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-medium text-secondary">
              Judul
            </label>
            <input
              type="text"
              placeholder="Judul notifikasi..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border border-border px-4 py-2.5 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          {/* Message */}
          <div className="mb-4">
            <label className="mb-1.5 block text-xs font-medium text-secondary">
              Pesan
            </label>
            <textarea
              placeholder="Isi pesan notifikasi..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              rows={3}
              className="w-full rounded-lg border border-border px-4 py-2.5 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={sending || !title.trim() || !message.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
          >
            <Send size={16} />
            {sending ? "Mengirim..." : "Kirim Notifikasi"}
          </button>
        </div>
      </form>

      {/* History */}
      <div className="rounded-xl border border-border bg-white">
        <div className="border-b border-border px-4 py-3">
          <h2 className="text-sm font-semibold text-secondary">
            Riwayat Broadcast
          </h2>
        </div>
        {history.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted">
            Belum ada broadcast
          </p>
        ) : (
          <div>
            {history.map((item, i) => (
              <div
                key={i}
                className="border-b border-border px-4 py-3 last:border-0"
              >
                <div className="mb-1 flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      item.type === "promo"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {item.type === "promo" ? "Promo" : "Umum"}
                  </span>
                  <span className="text-[10px] text-muted">
                    {item.count} penerima
                  </span>
                </div>
                <p className="text-sm font-medium text-secondary">
                  {item.title}
                </p>
                <p className="text-xs text-muted line-clamp-2">
                  {item.message}
                </p>
                <p className="mt-1 text-[10px] text-muted">
                  {new Date(item.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
