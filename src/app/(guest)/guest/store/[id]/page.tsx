"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Star, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Store, Product, Category } from "@/types/database";
import ProductCard from "@/components/product-card";

export default function GuestStoreDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [store, setStore] = useState<(Store & { locations?: { name: string } }) | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStore();
  }, []);

  async function loadStore() {
    const [storeRes, productsRes, catsRes] = await Promise.all([
      supabase
        .from("stores")
        .select("*, locations(name)")
        .eq("id", id)
        .single(),
      supabase
        .from("products")
        .select("*")
        .eq("store_id", id)
        .eq("is_available", true)
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("sort_order"),
    ]);

    if (storeRes.data) setStore(storeRes.data as Store & { locations?: { name: string } });
    if (productsRes.data) setProducts(productsRes.data);
    if (catsRes.data) setCategories(catsRes.data);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-24">
        <p className="text-muted">Toko tidak ditemukan</p>
        <button
          onClick={() => router.back()}
          className="rounded-lg bg-primary px-6 py-2 text-sm text-white"
        >
          Kembali
        </button>
      </div>
    );
  }

  const filteredProducts =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category_id === activeCategory);

  const categoryCounts = categories
    .map((cat) => ({
      ...cat,
      count: products.filter((p) => p.category_id === cat.id).length,
    }))
    .filter((cat) => cat.count > 0);

  return (
    <div className="flex flex-col pb-20">
      {/* Banner */}
      <div className="relative h-40 bg-gradient-to-br from-primary to-primary-dark">
        <button
          onClick={() => router.back()}
          className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/20"
        >
          <ArrowLeft size={20} className="text-white" />
        </button>
      </div>

      {/* Store Info */}
      <div className="relative -mt-10 px-4">
        <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center gap-3">
            {store.logo_url ? (
              <img
                src={store.logo_url}
                alt={store.name}
                className="h-14 w-14 rounded-xl border border-border object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary-light text-xl font-bold text-primary">
                {store.name.charAt(0)}
              </div>
            )}
            <div className="flex-1">
              <h1 className="text-lg font-bold text-secondary">{store.name}</h1>
              {store.locations && (
                <div className="flex items-center gap-1 text-xs text-muted">
                  <MapPin size={12} />
                  {(store.locations as { name: string }).name}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1">
              <Star size={14} className="fill-yellow-400 text-yellow-400" />
              <span className="font-medium text-secondary">
                {store.rating?.toFixed(1) || "0.0"}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={14} className="text-muted" />
              <span
                className={
                  store.is_active ? "font-medium text-success" : "text-danger"
                }
              >
                {store.is_active ? "Buka" : "Tutup"}
              </span>
            </div>
            <span className="text-muted">{products.length} produk</span>
          </div>

          {store.description && (
            <p className="mt-3 text-xs text-muted">{store.description}</p>
          )}
        </div>
      </div>

      {/* Login CTA */}
      <div className="mx-4 mt-3 rounded-xl bg-primary-light p-3">
        <p className="mb-2 text-center text-xs text-secondary">
          Daftar atau masuk untuk memesan dari toko ini
        </p>
        <div className="flex gap-2">
          <Link
            href="/login"
            className="flex-1 rounded-lg border border-primary py-2 text-center text-xs font-semibold text-primary"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="flex-1 rounded-lg bg-primary py-2 text-center text-xs font-semibold text-white"
          >
            Daftar
          </Link>
        </div>
      </div>

      {/* Category Tabs */}
      {categoryCounts.length > 0 && (
        <div className="mt-4 flex gap-2 overflow-x-auto px-4">
          <button
            onClick={() => setActiveCategory("all")}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === "all"
                ? "bg-primary text-white"
                : "bg-gray-100 text-muted"
            }`}
          >
            Semua ({products.length})
          </button>
          {categoryCounts.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCategory === cat.id
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-muted"
              }`}
            >
              {cat.icon_url} {cat.name} ({cat.count})
            </button>
          ))}
        </div>
      )}

      {/* Products Grid */}
      <div className="mt-4 grid grid-cols-2 gap-3 px-4">
        {filteredProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            hrefPrefix="/guest/product"
          />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="py-16 text-center">
          <p className="text-sm text-muted">Tidak ada produk</p>
        </div>
      )}
    </div>
  );
}
