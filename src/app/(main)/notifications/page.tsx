"use client";

import { useState, useEffect } from "react";
import { Bell, Tag, ShoppingBag, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/types/database";

const typeConfig = {
  general: { icon: Bell, color: "bg-blue-100 text-blue-600" },
  promo: { icon: Tag, color: "bg-green-100 text-green-600" },
  order: { icon: ShoppingBag, color: "bg-orange-100 text-primary" },
  loyalty: { icon: Star, color: "bg-yellow-100 text-yellow-600" },
};

export default function NotificationsPage() {
  const supabase = createClient();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  async function loadNotifications() {
    const { data } = await supabase
      .from("notifications")
      .select("*")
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

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      <div className="border-b border-border px-4 pb-4 pt-12">
        <h1 className="text-xl font-bold text-secondary">Notifikasi</h1>
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24">
          <Bell size={48} className="text-muted/30" />
          <p className="text-sm text-muted">Belum ada notifikasi</p>
        </div>
      ) : (
        <div className="flex flex-col">
          {notifications.map((notif) => {
            const config = typeConfig[notif.type];
            const Icon = config.icon;

            return (
              <button
                key={notif.id}
                onClick={() => markAsRead(notif.id)}
                className={`flex gap-3 border-b border-border px-4 py-4 text-left transition-colors ${
                  notif.is_read ? "bg-white" : "bg-primary-light"
                }`}
              >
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
                {!notif.is_read && (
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
