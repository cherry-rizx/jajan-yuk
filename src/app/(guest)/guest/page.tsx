"use client";

import { useState, useEffect } from "react";
import { MapPin, Search, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProductCard from "@/components/product-card";
import CategoryChip from "@/components/category-chip";
import type { Product, Category, Store } from "@/types/database";
import Link from "next/link";

type ProductWithStore = Product & { store: Pick<Store, "name"> };

const categoryIcons: Record<string, string> = {
  Makanan: "🍔",
  Minuman: "🥤",
  Camilan: "🍿",
};

export default function GuestBerandaPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [featuredStores, setFeaturedStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadProducts();
  }, [activeCategory]);

  async function loadData() {
    const [categoriesRes, storesRes] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order"),
      supabase
        .from("stores")
        .select("*")
        .eq("is_active", true)
        .order("rating", { ascending: false })
        .limit(5),
    ]);

    if (categoriesRes.data) setCategories(categoriesRes.data);
    if (storesRes.data) setFeaturedStores(storesRes.data);

    await loadProducts();
    setLoading(false);
  }

  async function loadProducts() {
    let query = supabase
      .from("products")
      .select("*, store:stores(name)")
      .eq("is_available", true)
      .order("created_at", { ascending: false })
      .limit(20);

    if (activeCategory !== "all") {
      query = query.eq("category_id", activeCategory);
    }

    const { data } = await query;
    if (data) setProducts(data as unknown as ProductWithStore[]);
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/guest/jelajah?q=${encodeURIComponent(searchQuery)}`;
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
      {/* Guest Banner */}
      <div className="bg-secondary px-4 py-2 text-center text-xs text-white">
        Mode Tamu —{" "}
        <Link href="/register" className="font-semibold underline">
          Daftar
        </Link>{" "}
        untuk memesan
      </div>

      {/* Header */}
      <div className="bg-primary px-4 pb-6 pt-8">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-white">Jajan Yuk</h1>
            <span className="mt-0.5 flex items-center gap-1 text-xs text-white/80">
              <MapPin size={12} />
              Semua Lokasi
            </span>
          </div>
          <Link
            href="/login"
            className="rounded-lg bg-white/20 px-3 py-1.5 text-xs font-semibold text-white"
          >
            Masuk
          </Link>
        </div>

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

      {/* Categories */}
      <div className="px-4 py-4">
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
              href="/guest/jelajah"
              className="flex items-center text-xs font-medium text-primary"
            >
              Lihat Semua <ChevronRight size={14} />
            </Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {featuredStores.map((store) => (
              <Link
                key={store.id}
                href={`/guest/store/${store.id}`}
                className="flex w-32 shrink-0 flex-col items-center gap-2 rounded-xl border border-border p-3"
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
                  <p className="text-[10px] text-muted">⭐ {store.rating}</p>
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Products */}
      <div className="px-4 pb-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-secondary">
            {activeCategory === "all"
              ? "Jajanan Terbaru"
              : categories.find((c) => c.id === activeCategory)?.name ||
                "Produk"}
          </h2>
        </div>

        {products.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="text-4xl">🍽️</span>
            <p className="text-sm text-muted">Belum ada produk tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                hrefPrefix="/guest"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
