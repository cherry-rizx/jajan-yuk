"use client";

import { useState, useEffect } from "react";
import { ToggleLeft, ToggleRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Store, Profile, Location } from "@/types/database";

type StoreWithOwner = Store & {
  profiles: Pick<Profile, "full_name">;
  locations: Pick<Location, "name"> | null;
};

export default function AdminStoresPage() {
  const supabase = createClient();
  const [stores, setStores] = useState<StoreWithOwner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStores();
  }, []);

  async function loadStores() {
    const { data } = await supabase
      .from("stores")
      .select("*, profiles:owner_id(full_name), locations:location_id(name)")
      .order("created_at", { ascending: false });

    if (data) setStores(data as unknown as StoreWithOwner[]);
    setLoading(false);
  }

  async function toggleActive(id: string, current: boolean) {
    setStores((prev) =>
      prev.map((s) => (s.id === id ? { ...s, is_active: !current } : s))
    );
    await supabase.from("stores").update({ is_active: !current }).eq("id", id);
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-bold text-secondary">Kelola Toko</h1>

      {stores.length === 0 ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <p className="text-sm text-muted">Belum ada toko</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {stores.map((store) => (
            <div
              key={store.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-white p-4"
            >
              <div className="h-12 w-12 shrink-0 rounded-lg bg-primary-light">
                {store.logo_url ? (
                  <img
                    src={store.logo_url}
                    alt={store.name}
                    className="h-full w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-lg">
                    🏪
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-secondary">
                  {store.name}
                </h3>
                <p className="text-xs text-muted">
                  {store.profiles.full_name}
                  {store.locations && ` · ${store.locations.name}`}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-muted">
                    ⭐ {store.rating}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                      store.is_active
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-muted"
                    }`}
                  >
                    {store.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                  {store.qris_url && (
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-medium text-blue-700">
                      QRIS
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => toggleActive(store.id, store.is_active)}
                title={store.is_active ? "Nonaktifkan" : "Aktifkan"}
              >
                {store.is_active ? (
                  <ToggleRight size={30} className="text-success" />
                ) : (
                  <ToggleLeft size={30} className="text-muted" />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
