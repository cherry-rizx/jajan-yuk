"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Gift, Star, ShoppingBag, TrendingUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { LoyaltyPoint } from "@/types/database";

export default function PointsPage() {
  const router = useRouter();
  const supabase = createClient();

  const [points, setPoints] = useState<LoyaltyPoint[]>([]);
  const [totalPoints, setTotalPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "earned" | "used">("all");

  useEffect(() => {
    loadPoints();
  }, []);

  async function loadPoints() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("loyalty_points")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (data) {
      setPoints(data);
      setTotalPoints(data.reduce((sum, p) => sum + p.points, 0));
    }
    setLoading(false);
  }

  const filteredPoints =
    filter === "all"
      ? points
      : filter === "earned"
        ? points.filter((p) => p.points > 0)
        : points.filter((p) => p.points < 0);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex flex-col pb-6">
      {/* Header */}
      <div className="bg-gradient-to-br from-primary to-primary-dark px-4 pb-6 pt-12">
        <div className="mb-4 flex items-center gap-3">
          <button onClick={() => router.back()}>
            <ArrowLeft size={22} className="text-white" />
          </button>
          <h1 className="text-lg font-bold text-white">Poin Jajan</h1>
        </div>

        {/* Points Card */}
        <div className="rounded-2xl bg-white/15 p-5 backdrop-blur-sm">
          <div className="mb-1 flex items-center gap-2">
            <Gift size={20} className="text-white" />
            <span className="text-sm font-medium text-white/80">Total Poin</span>
          </div>
          <p className="mb-3 text-4xl font-bold text-white">
            {totalPoints.toLocaleString("id-ID")}
          </p>
          <p className="text-xs text-white/60">
            Kumpulkan poin dari setiap pembelian dan tukarkan dengan diskon menarik!
          </p>
        </div>
      </div>

      {/* How to earn */}
      <div className="mx-4 -mt-3 mb-4 rounded-xl border border-border bg-white p-4 shadow-sm">
        <h3 className="mb-3 text-sm font-semibold text-secondary">
          Cara Mendapatkan Poin
        </h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-light">
              <ShoppingBag size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-xs font-medium text-secondary">
                Selesaikan Pesanan
              </p>
              <p className="text-[10px] text-muted">
                +10 poin untuk setiap pesanan selesai
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50">
              <Star size={16} className="text-green-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-secondary">Beri Review</p>
              <p className="text-[10px] text-muted">
                +5 poin untuk setiap review produk
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50">
              <TrendingUp size={16} className="text-blue-600" />
            </div>
            <div>
              <p className="text-xs font-medium text-secondary">Bonus Spesial</p>
              <p className="text-[10px] text-muted">
                Poin bonus di event & promo tertentu
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="mb-3 flex gap-2 px-4">
        {[
          { key: "all" as const, label: "Semua" },
          { key: "earned" as const, label: "Didapat" },
          { key: "used" as const, label: "Digunakan" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              filter === tab.key
                ? "bg-primary text-white"
                : "bg-gray-100 text-muted hover:bg-gray-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* History */}
      <div className="px-4">
        <h3 className="mb-2 text-sm font-semibold text-secondary">
          Riwayat Poin
        </h3>

        {filteredPoints.length === 0 ? (
          <div className="rounded-xl border border-border bg-white py-12 text-center">
            <Gift size={36} className="mx-auto mb-2 text-muted/30" />
            <p className="text-sm text-muted">Belum ada riwayat poin</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filteredPoints.map((point) => (
              <div
                key={point.id}
                className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    point.points > 0
                      ? "bg-green-100 text-green-600"
                      : "bg-red-100 text-danger"
                  }`}
                >
                  {point.points > 0 ? (
                    <TrendingUp size={16} />
                  ) : (
                    <Gift size={16} />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-secondary">
                    {point.description || (point.points > 0 ? "Poin Didapat" : "Poin Digunakan")}
                  </p>
                  <p className="text-[10px] text-muted">
                    {new Date(point.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <span
                  className={`text-sm font-bold ${
                    point.points > 0 ? "text-green-600" : "text-danger"
                  }`}
                >
                  {point.points > 0 ? "+" : ""}
                  {point.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
