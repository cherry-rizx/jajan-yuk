"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Image as ImageIcon,
  UserCheck,
  Shield,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/types/database";

export default function AdminUserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [ktmUrl, setKtmUrl] = useState<string | null>(null);
  const [showKtm, setShowKtm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showRejectForm, setShowRejectForm] = useState(false);

  useEffect(() => {
    loadUser();
  }, [params.id]);

  async function loadUser() {
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", params.id)
      .single();

    if (data) {
      setUser(data);
      if (data.ktm_url) {
        const { data: urlData } = await supabase.storage
          .from("documents")
          .createSignedUrl(data.ktm_url, 3600);
        if (urlData) setKtmUrl(urlData.signedUrl);
      }
    }
    setLoading(false);
  }

  async function approveUser() {
    if (!user) return;
    setUpdating(true);

    await supabase
      .from("profiles")
      .update({ status: "verified", rejected_reason: null })
      .eq("id", user.id);

    setUser((prev) => (prev ? { ...prev, status: "verified" } : prev));
    setUpdating(false);
  }

  async function rejectUser() {
    if (!user || !rejectReason.trim()) return;
    setUpdating(true);

    await supabase
      .from("profiles")
      .update({ status: "rejected", rejected_reason: rejectReason })
      .eq("id", user.id);

    setUser((prev) =>
      prev ? { ...prev, status: "rejected", rejected_reason: rejectReason } : prev
    );
    setShowRejectForm(false);
    setUpdating(false);
  }

  async function changeRole(newRole: "buyer" | "seller" | "admin") {
    if (!user) return;
    setUpdating(true);

    await supabase
      .from("profiles")
      .update({ role: newRole })
      .eq("id", user.id);

    setUser((prev) => (prev ? { ...prev, role: newRole } : prev));
    setUpdating(false);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center gap-3 py-16">
        <p className="text-sm text-muted">User tidak ditemukan</p>
      </div>
    );
  }

  const statusColor: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    verified: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-danger",
    suspended: "bg-gray-100 text-muted",
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-lg font-bold text-secondary">Detail User</h1>
      </div>

      <div className="flex flex-col gap-4">
        {/* Profile Info */}
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-4 flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-2xl font-bold text-primary">
              {user.full_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-secondary">
                {user.full_name}
              </h2>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    statusColor[user.status]
                  }`}
                >
                  {user.status === "pending"
                    ? "Menunggu Verifikasi"
                    : user.status === "verified"
                      ? "Terverifikasi"
                      : user.status === "rejected"
                        ? "Ditolak"
                        : "Ditangguhkan"}
                </span>
                <span className="rounded-full bg-secondary/10 px-2.5 py-0.5 text-xs font-medium text-secondary">
                  {user.role}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">NIM</span>
              <span className="font-medium text-secondary">
                {user.nim || "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Telepon</span>
              <span className="font-medium text-secondary">
                {user.phone || "—"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Terdaftar</span>
              <span className="font-medium text-secondary">
                {new Date(user.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>

        {/* KTM */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-secondary">
            Foto KTM
          </h3>
          {ktmUrl ? (
            <>
              <button
                onClick={() => setShowKtm(!showKtm)}
                className="mb-3 flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs font-medium text-primary hover:bg-gray-100"
              >
                <ImageIcon size={14} />
                {showKtm ? "Sembunyikan" : "Lihat Foto KTM"}
              </button>
              {showKtm && (
                <img
                  src={ktmUrl}
                  alt="KTM"
                  className="max-h-72 rounded-lg border border-border"
                />
              )}
            </>
          ) : (
            <p className="text-xs text-muted">KTM belum diupload</p>
          )}

          {user.rejected_reason && (
            <div className="mt-3 rounded-lg bg-red-50 p-3">
              <p className="text-xs font-medium text-danger">Alasan Penolakan:</p>
              <p className="text-xs text-danger">{user.rejected_reason}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        {user.status === "pending" && (
          <div className="rounded-xl border border-border bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold text-secondary">
              Verifikasi
            </h3>

            {showRejectForm ? (
              <div>
                <textarea
                  placeholder="Alasan penolakan..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  className="mb-3 w-full rounded-lg border border-border px-3 py-2 text-sm focus:border-primary focus:outline-none"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setShowRejectForm(false)}
                    className="flex-1 rounded-lg border border-border py-2.5 text-xs font-medium text-muted"
                  >
                    Batal
                  </button>
                  <button
                    onClick={rejectUser}
                    disabled={updating || !rejectReason.trim()}
                    className="flex-1 rounded-lg bg-danger py-2.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Tolak User
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={() => setShowRejectForm(true)}
                  disabled={updating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-danger py-2.5 text-xs font-semibold text-danger hover:bg-red-50 disabled:opacity-50"
                >
                  <XCircle size={14} />
                  Tolak
                </button>
                <button
                  onClick={approveUser}
                  disabled={updating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-success py-2.5 text-xs font-semibold text-white hover:bg-green-600 disabled:opacity-50"
                >
                  <CheckCircle size={14} />
                  Verifikasi
                </button>
              </div>
            )}
          </div>
        )}

        {/* Change Role */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-secondary">
            <Shield size={14} />
            Ubah Role
          </h3>
          <div className="flex gap-2">
            {(["buyer", "seller", "admin"] as const).map((role) => (
              <button
                key={role}
                onClick={() => changeRole(role)}
                disabled={updating || user.role === role}
                className={`flex-1 rounded-lg py-2.5 text-xs font-medium capitalize ${
                  user.role === role
                    ? "bg-primary text-white"
                    : "border border-border text-secondary hover:bg-gray-50"
                } disabled:opacity-50`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
