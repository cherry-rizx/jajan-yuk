"use client";

import { useState, useEffect } from "react";
import {
  MapPin,
  Search,
  ChevronRight,
  ChevronDown,
  X,
  Star,
  Gift,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProductCard from "@/components/product-card";
import CategoryChip from "@/components/category-chip";
import type {
  Product,
  Category,
  Store,
  Location,
  Profile,
} from "@/types/database";
import Link from "next/link";

type ProductWithStore = Product & { store: Pick<Store, "name"> };

const categoryIcons: Record<string, string> = {
  Makanan: "🍔",
  Minuman: "🥤",
  Camilan: "🍿",
};

export default function BerandaPage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [featuredStores, setFeaturedStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [loyaltyPoints, setLoyaltyPoints] = useState(0);

  // Location selection
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(
    null
  );
  const [showLocationModal, setShowLocationModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [activeCategory, selectedLocation]);

  async function loadData() {
    const [categoriesRes, storesRes, locationsRes, userRes] = await Promise.all(
      [
        supabase.from("categories").select("*").order("sort_order"),
        supabase
          .from("stores")
          .select("*")
          .eq("is_active", true)
          .order("rating", { ascending: false })
          .limit(5),
        supabase.from("locations").select("*").order("name"),
        supabase.auth.getUser(),
      ]
    );

    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (storesRes.data) setFeaturedStores(storesRes.data);
    if (locationsRes.data) setLocations(locationsRes.data);

    if (userRes.data.user) {
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userRes.data.user.id)
        .single();
      if (profileData) setProfile(profileData);

      const { data: pointsData } = await supabase
        .from("loyalty_points")
        .select("points")
        .eq("user_id", userRes.data.user.id);
      if (pointsData) {
        setLoyaltyPoints(pointsData.reduce((sum, p) => sum + p.points, 0));
      }
    }

    await loadProducts();
    setLoading(false);
  }

  async function loadProducts() {
    if (selectedLocation) {
      const { data: locationStores } = await supabase
        .from("stores")
        .select("id")
        .eq("location_id", selectedLocation.id);
      const storeIds = (locationStores || []).map((s) => s.id);
      if (storeIds.length === 0) {
        setProducts([]);
        return;
      }
      let query = supabase
        .from("products")
        .select("*, store:stores(name)")
        .eq("is_available", true)
        .in("store_id", storeIds)
        .order("created_at", { ascending: false })
        .limit(20);
      if (activeCategory !== "all") query = query.eq("category_id", activeCategory);
      const { data } = await query;
      if (data) setProducts(data as unknown as ProductWithStore[]);
    } else {
      let query = supabase
        .from("products")
        .select("*, store:stores(name)")
        .eq("is_available", true)
        .order("created_at", { ascending: false })
        .limit(20);
      if (activeCategory !== "all") query = query.eq("category_id", activeCategory);
      const { data } = await query;
      if (data) setProducts(data as unknown as ProductWithStore[]);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/jelajah?q=${encodeURIComponent(searchQuery)}`;
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-sm text-muted">Memuat jajanan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Header */}
      <div className="bg-primary px-4 pb-6 pt-12">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">
              Halo, {profile?.full_name?.split(" ")[0] || "Jajan Yuk"} 👋
            </h1>
            <button
              onClick={() => setShowLocationModal(true)}
              className="mt-0.5 flex items-center gap-1 text-xs text-white/80"
            >
              <MapPin size={12} />
              {selectedLocation ? selectedLocation.name : "Pilih Lokasi"}
              <ChevronDown size={12} />
            </button>
          </div>
          {/* Loyalty Points Badge */}
          <Link
            href="/account"
            className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5"
          >
            <Gift size={14} className="text-yellow-300" />
            <span className="text-xs font-semibold text-white">
              {loyaltyPoints} Poin
            </span>
          </Link>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch}>
          <div className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Cari jajanan favoritmu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 text-sm text-secondary placeholder:text-muted/60 focus:outline-none"
            />
          </div>
        </form>
      </div>

      {/* Promo Banner */}
      <div className="px-4 py-4">
        <div className="rounded-xl bg-gradient-to-r from-primary to-orange-400 p-4">
          <p className="text-xs font-semibold text-white/80">
            PROMO MAHASISWA BARU
          </p>
          <p className="mt-1 text-lg font-bold text-white">
            Diskon 20% Pesanan Pertama
          </p>
          <p className="mt-0.5 text-xs text-white/80">
            Gunakan kode: MAHASISWABARU
          </p>
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 pb-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-secondary">Kategori</h2>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <CategoryChip
            name="Semua"
            icon="📋"
            isActive={activeCategory === "all"}
            onClick={() => setActiveCategory("all")}
          />
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              name={cat.name}
              icon={categoryIcons[cat.name] || "🍽️"}
              isActive={activeCategory === cat.id}
              onClick={() => setActiveCategory(cat.id)}
            />
          ))}
        </div>
      </div>

      {/* Toko Pilihan */}
      {featuredStores.length > 0 && (
        <div className="px-4 pb-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-semibold text-secondary">
              Toko Pilihan
            </h2>
            <Link
              href="/jelajah?tab=stores"
              className="flex items-center text-xs font-medium text-primary"
            >
              Lihat Semua <ChevronRight size={14} />
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {featuredStores.map((store) => (
              <Link
                key={store.id}
                href={`/store/${store.id}`}
                className="flex w-32 shrink-0 flex-col items-center gap-2 rounded-xl border border-border p-3 hover:shadow-sm"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary-light">
                  {store.logo_url ? (
                    <img
                      src={store.logo_url}
                      alt={store.name}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-xl">🏪</span>
                  )}
                </div>
                <p className="text-center text-xs font-medium text-secondary line-clamp-2">
                  {store.name}
                </p>
                {store.rating > 0 && (
                  <p className="flex items-center gap-0.5 text-[10px] text-muted">
                    <Star
                      size={10}
                      className="fill-yellow-400 text-yellow-400"
                    />
                    {store.rating.toFixed(1)}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      <div className="px-4 pb-24">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-secondary">
            {activeCategory === "all"
              ? "Jajanan Terbaru"
              : categories.find((c) => c.id === activeCategory)?.name ||
                "Produk"}
          </h2>
          <Link
            href="/jelajah"
            className="flex items-center text-xs font-medium text-primary"
          >
            Lihat Semua <ChevronRight size={14} />
          </Link>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="text-4xl">🍽️</span>
            <p className="text-sm text-muted">Belum ada produk tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Location Selection Modal */}
      {showLocationModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
          <div className="w-full max-w-[393px] rounded-t-2xl bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-secondary">
                Pilih Lokasi Kampus
              </h2>
              <button onClick={() => setShowLocationModal(false)}>
                <X size={22} className="text-muted" />
              </button>
            </div>

            {/* All locations */}
            <button
              onClick={() => {
                setSelectedLocation(null);
                setShowLocationModal(false);
              }}
              className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left ${
                !selectedLocation
                  ? "border-primary bg-primary-light"
                  : "border-border"
              }`}
            >
              <MapPin
                size={18}
                className={
                  !selectedLocation ? "text-primary" : "text-muted"
                }
              />
              <div>
                <p className="text-sm font-medium text-secondary">
                  Semua Lokasi
                </p>
                <p className="text-xs text-muted">
                  Tampilkan dari semua kampus
                </p>
              </div>
            </button>

            <div className="max-h-64 overflow-y-auto">
              {locations.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => {
                    setSelectedLocation(loc);
                    setShowLocationModal(false);
                  }}
                  className={`mb-2 flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left ${
                    selectedLocation?.id === loc.id
                      ? "border-primary bg-primary-light"
                      : "border-border"
                  }`}
                >
                  <MapPin
                    size={18}
                    className={
                      selectedLocation?.id === loc.id
                        ? "text-primary"
                        : "text-muted"
                    }
                  />
                  <div>
                    <p className="text-sm font-medium text-secondary">
                      {loc.name}
                    </p>
                    {loc.address && (
                      <p className="text-xs text-muted">{loc.address}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
