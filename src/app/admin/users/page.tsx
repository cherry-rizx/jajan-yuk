"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ChevronRight, UserCheck, UserX, Clock, Search } from "lucide-react";
import type { Profile } from "@/types/database";

const statusConfig: Record<
  string,
  { text: string; color: string; icon: typeof Clock }
> = {
  pending: { text: "Menunggu", color: "bg-yellow-100 text-yellow-700", icon: Clock },
  verified: { text: "Terverifikasi", color: "bg-green-100 text-green-700", icon: UserCheck },
  rejected: { text: "Ditolak", color: "bg-red-100 text-danger", icon: UserX },
  suspended: { text: "Ditangguhkan", color: "bg-gray-100 text-muted", icon: UserX },
};

export default function AdminUsersPage() {
  const supabase = createClient();

  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadUsers();
  }, [filter]);

  async function loadUsers() {
    setLoading(true);
    let query = supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false });

    if (filter !== "all") {
      query = query.eq("status", filter);
    }

    const { data } = await query;
    if (data) setUsers(data);
    setLoading(false);
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">
        Verifikasi User
      </h1>

      {/* Search */}
      <div className="mb-4 flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2">
        <Search size={16} className="text-muted" />
        <input
          type="text"
          placeholder="Cari nama atau NIM..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 text-sm placeholder:text-muted/60 focus:outline-none"
        />
      </div>

      {/* Filter */}
      <div className="mb-4 flex gap-2 overflow-x-auto">
        {[
          { value: "pending", label: "Menunggu" },
          { value: "verified", label: "Terverifikasi" },
          { value: "rejected", label: "Ditolak" },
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

      {(() => {
        const displayed = users.filter((u) =>
          !search ||
          u.full_name.toLowerCase().includes(search.toLowerCase()) ||
          (u.nim && u.nim.toLowerCase().includes(search.toLowerCase()))
        );

        if (loading) return (
          <div className="flex h-40 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        );

        if (displayed.length === 0) return (
          <div className="rounded-xl border border-border bg-white py-16 text-center">
            <p className="text-sm text-muted">Tidak ada user</p>
          </div>
        );

        return (
        <div className="flex flex-col gap-2">
          {displayed.map((user) => {
            const config = statusConfig[user.status] || statusConfig.pending;
            return (
              <Link
                key={user.id}
                href={`/admin/users/${user.id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-white p-4 hover:shadow-sm"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {user.full_name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-secondary">
                      {user.full_name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${config.color}`}
                    >
                      {config.text}
                    </span>
                  </div>
                  <p className="text-xs text-muted">
                    NIM: {user.nim || "—"} · {user.role}
                  </p>
                  <p className="text-[10px] text-muted">
                    {new Date(user.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <ChevronRight size={18} className="text-muted" />
              </Link>
            );
          })}
        </div>
        );
      })()}
    </div>
  );
}
