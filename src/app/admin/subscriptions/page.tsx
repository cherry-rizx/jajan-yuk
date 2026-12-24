"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle,
  XCircle,
  Clock,
  Image as ImageIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { SellerSubscription, Profile } from "@/types/database";

type SubWithUser = SellerSubscription & {
  profiles: Pick<Profile, "full_name" | "nim">;
};

export default function AdminSubscriptionsPage() {
  const supabase = createClient();

  const [subs, setSubs] = useState<SubWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [proofUrls, setProofUrls] = useState<Record<string, string>>({});
  const [showProof, setShowProof] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    loadSubs();
  }, [filter]);

  async function loadSubs() {
    setLoading(true);

    let query = supabase
      .from("seller_subscriptions")
      .select("*, profiles:user_id(full_name, nim)")
      .order("created_at", { ascending: false });

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data } = await query;
    if (data) {
      const subsData = data as unknown as SubWithUser[];
      setSubs(subsData);

      // Preload proof URLs
      const urls: Record<string, string> = {};
      for (const sub of subsData) {
        if (sub.payment_proof) {
          const { data: urlData } = await supabase.storage
            .from("payment-proofs")
            .createSignedUrl(sub.payment_proof, 3600);
          if (urlData) urls[sub.id] = urlData.signedUrl;
        }
      }
      setProofUrls(urls);
    }
    setLoading(false);
  }

  async function approveSub(id: string, userId: string) {
    setUpdating(id);

    const now = new Date();
    const expires = new Date(now);
    expires.setDate(expires.getDate() + 30);

    // Activate subscription
    await supabase
      .from("seller_subscriptions")
      .update({
        status: "active",
        started_at: now.toISOString(),
        expires_at: expires.toISOString(),
      })
      .eq("id", id);

    // Activate store
    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", userId)
      .single();

    if (store) {
      await supabase
        .from("stores")
        .update({ is_active: true })
        .eq("id", store.id);
    }

    setSubs((prev) =>
      prev.map((s) =>
        s.id === id
          ? {
              ...s,
              status: "active",
              started_at: now.toISOString(),
              expires_at: expires.toISOString(),
            }
          : s
      )
    );
    setUpdating(null);
  }

  async function rejectSub(id: string) {
    setUpdating(id);

    await supabase
      .from("seller_subscriptions")
      .update({ status: "cancelled" })
      .eq("id", id);

    setSubs((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: "cancelled" } : s))
    );
    setUpdating(null);
  }

  const statusConfig: Record<string, { text: string; color: string }> = {
    pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700" },
    active: { text: "Aktif", color: "bg-green-100 text-green-700" },
    expired: { text: "Expired", color: "bg-red-100 text-danger" },
    cancelled: { text: "Ditolak", color: "bg-gray-100 text-muted" },
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">
        Kelola Langganan
      </h1>

      <div className="mb-4 flex gap-2 overflow-x-auto">
        {[
          { value: "pending", label: "Menunggu" },
          { value: "active", label: "Aktif" },
          { value: "expired", label: "Expired" },
          { value: "all", label: "Semua" },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium ${
              filter === f.value
                ? "bg-primary text-white"
                : "bg-white text-secondary border border-border"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {subs.length === 0 ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <p className="text-sm text-muted">Tidak ada data langganan</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {subs.map((sub) => {
            const badge = statusConfig[sub.status] || statusConfig.pending;
            return (
              <div
                key={sub.id}
                className="rounded-xl border border-border bg-white p-4"
              >
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-secondary">
                      {sub.profiles.full_name}
                    </p>
                    <p className="text-xs text-muted">
                      NIM: {sub.profiles.nim || "—"}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge.color}`}
                  >
                    {badge.text}
                  </span>
                </div>

                <div className="mb-3 flex gap-4 text-xs text-muted">
                  <span>
                    Paket: {sub.plan_name}
                  </span>
                  <span>
                    Rp{sub.price.toLocaleString("id-ID")}
                  </span>
                  <span>
                    {new Date(sub.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}
                  </span>
                </div>

                {sub.expires_at && (
                  <p className="mb-3 text-xs text-muted">
                    Berlaku:{" "}
                    {new Date(sub.started_at!).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })}{" "}
                    —{" "}
                    {new Date(sub.expires_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                )}

                {/* Payment proof */}
                {proofUrls[sub.id] && (
                  <>
                    <button
                      onClick={() =>
                        setShowProof(showProof === sub.id ? null : sub.id)
                      }
                      className="mb-3 flex items-center gap-1 text-xs font-medium text-primary"
                    >
                      <ImageIcon size={12} />
                      {showProof === sub.id ? "Sembunyikan" : "Lihat Bukti"}
                    </button>
                    {showProof === sub.id && (
                      <img
                        src={proofUrls[sub.id]}
                        alt="Bukti bayar"
                        className="mb-3 max-h-48 rounded-lg border border-border"
                      />
                    )}
                  </>
                )}

                {/* Actions */}
                {sub.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => rejectSub(sub.id)}
                      disabled={updating === sub.id}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-danger py-2 text-xs font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={14} />
                      Tolak
                    </button>
                    <button
                      onClick={() => approveSub(sub.id, sub.user_id)}
                      disabled={updating === sub.id}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-success py-2 text-xs font-semibold text-white hover:bg-green-600 disabled:opacity-50"
                    >
                      <CheckCircle size={14} />
                      Approve (30 hari)
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
