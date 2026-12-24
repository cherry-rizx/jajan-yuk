"use client";

import { useState, useEffect } from "react";
import { Bell, Tag, ShoppingBag, Star, Trash2, Check, ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types/database";

const typeConfig: Record<string, { icon: typeof Bell; color: string; label: string }> = {
  general: { icon: Bell, color: "bg-blue-100 text-blue-600", label: "Umum" },
  promo: { icon: Tag, color: "bg-green-100 text-green-600", label: "Promo" },
  order: { icon: ShoppingBag, color: "bg-orange-100 text-primary", label: "Pesanan" },
  loyalty: { icon: Star, color: "bg-yellow-100 text-yellow-600", label: "Poin Jajan" },
};

const tabs = [
  { key: "all", label: "Semua" },
  { key: "general", label: "Umum" },
  { key: "promo", label: "Promo" },
  { key: "order", label: "Pesanan" },
  { key: "loyalty", label: "Poin Jajan" },
];

export default function NotificationsPage() {
  const supabase = createClient();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all");
  const [selectMode, setSelectMode] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setNotifications(data);
    setLoading(false);
  }

  async function markAsRead(id: string) {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    await supabase.from("notifications").update({ is_read: true }).eq("id", id);
  }

  async function markAllAsRead() {
    const unreadIds = filteredNotifications
      .filter((n) => !n.is_read)
      .map((n) => n.id);
    if (unreadIds.length === 0) return;

    setNotifications((prev) =>
      prev.map((n) => (unreadIds.includes(n.id) ? { ...n, is_read: true } : n))
    );
    await supabase
      .from("notifications")
      .update({ is_read: true })
      .in("id", unreadIds);
  }

  function toggleSelect(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function deleteSelected() {
    const ids = Array.from(selected);
    if (ids.length === 0) return;

    setNotifications((prev) => prev.filter((n) => !selected.has(n.id)));
    setSelected(new Set());
    setSelectMode(false);
    await supabase.from("notifications").delete().in("id", ids);
  }

  const filteredNotifications =
    activeTab === "all"
      ? notifications
      : notifications.filter((n) => n.type === activeTab);

  const unreadCount = filteredNotifications.filter((n) => !n.is_read).length;

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="border-b border-border px-4 pb-3 pt-12">
        <div className="mb-3 flex items-center justify-between">
          <h1 className="text-xl font-bold text-secondary">Notifikasi</h1>
          <div className="flex items-center gap-2">
            {!selectMode ? (
              <>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary-light"
                  >
                    <Check size={14} />
                    Baca Semua
                  </button>
                )}
                <button
                  onClick={() => setSelectMode(true)}
                  className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-gray-100"
                >
                  <Trash2 size={14} />
                  Hapus
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={deleteSelected}
                  disabled={selected.size === 0}
                  className="flex items-center gap-1 rounded-lg bg-danger px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
                >
                  <Trash2 size={14} />
                  Hapus ({selected.size})
                </button>
                <button
                  onClick={() => {
                    setSelectMode(false);
                    setSelected(new Set());
                  }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted hover:bg-gray-100"
                >
                  Batal
                </button>
              </>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const count =
              tab.key === "all"
                ? notifications.length
                : notifications.filter((n) => n.type === tab.key).length;

            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === tab.key
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-muted hover:bg-gray-200"
                }`}
              >
                {tab.label}
                {count > 0 && (
                  <span
                    className={`ml-1 ${
                      activeTab === tab.key ? "text-white/70" : "text-muted/60"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* List */}
      {filteredNotifications.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
          <Bell size={48} className="text-muted/30" />
          <p className="text-sm text-muted">
            {activeTab === "all"
              ? "Belum ada notifikasi"
              : `Belum ada notifikasi ${tabs.find((t) => t.key === activeTab)?.label}`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col">
          {filteredNotifications.map((notif) => {
            const config = typeConfig[notif.type] || typeConfig.general;
            const Icon = config.icon;

            return (
              <button
                key={notif.id}
                onClick={() => {
                  if (selectMode) {
                    toggleSelect(notif.id);
                  } else {
                    markAsRead(notif.id);
                  }
                }}
                className={`flex gap-3 border-b border-border px-4 py-4 text-left transition-colors ${
                  notif.is_read ? "bg-white" : "bg-primary-light"
                } ${selectMode && selected.has(notif.id) ? "bg-red-50" : ""}`}
              >
                {selectMode && (
                  <div
                    className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 ${
                      selected.has(notif.id)
                        ? "border-danger bg-danger"
                        : "border-border"
                    }`}
                  >
                    {selected.has(notif.id) && (
                      <Check size={12} className="text-white" />
                    )}
                  </div>
                )}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${config.color}`}
                >
                  <Icon size={18} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-secondary">
                    {notif.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-muted line-clamp-2">
                    {notif.message}
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    {new Date(notif.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                {!selectMode && !notif.is_read && (
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
