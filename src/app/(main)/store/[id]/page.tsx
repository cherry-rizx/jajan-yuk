"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, Star, Clock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProductCard from "@/components/product-card";
import type { Store, Product, Location, Category } from "@/types/database";

type StoreDetail = Store & { location: Location | null };
type ProductWithStore = Product & { store: Pick<Store, "name"> };

export default function StoreDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [store, setStore] = useState<StoreDetail | null>(null);
  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStore();
  }, [params.id]);

  async function loadStore() {
    const [storeRes, productsRes, categoriesRes] = await Promise.all([
      supabase
        .from("stores")
        .select("*, location:locations(*)")
        .eq("id", params.id)
        .single(),
      supabase
        .from("products")
        .select("*, store:stores(name)")
        .eq("store_id", params.id)
        .eq("is_available", true)
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("sort_order"),
    ]);

    if (storeRes.data) setStore(storeRes.data as unknown as StoreDetail);
    if (productsRes.data)
      setProducts(productsRes.data as unknown as ProductWithStore[]);
    if (categoriesRes.data) setCategories(categoriesRes.data);
    setLoading(false);
  }

  const filteredProducts =
    activeCategory === "all"
      ? products
      : products.filter((p) => p.category_id === activeCategory);

  const storeCategories = categories.filter((cat) =>
    products.some((p) => p.category_id === cat.id)
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!store) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <span className="text-4xl">🏪</span>
        <p className="text-sm text-muted">Toko tidak ditemukan</p>
        <button
          onClick={() => router.back()}
          className="text-sm font-medium text-primary"
        >
          Kembali
        </button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Banner */}
      <div className="relative">
        <div className="h-40 bg-gradient-to-br from-primary to-primary-dark">
          {store.banner_url && (
            <img
              src={store.banner_url}
              alt={store.name}
              className="h-full w-full object-cover"
            />
          )}
        </div>
        <button
          onClick={() => router.back()}
          className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow"
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      {/* Store Info */}
      <div className="relative -mt-10 rounded-t-3xl bg-white px-4 pt-5 pb-4">
        <div className="mb-4 flex gap-4">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-primary-light shadow-md">
            {store.logo_url ? (
              <img
                src={store.logo_url}
                alt={store.name}
                className="h-full w-full rounded-xl object-cover"
              />
            ) : (
              <span className="text-3xl">🏪</span>
            )}
          </div>
          <div className="flex-1 pt-2">
            <h1 className="text-lg font-bold text-secondary">{store.name}</h1>
            {store.location && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted">
                <MapPin size={12} />
                {store.location.name}
              </p>
            )}
            <div className="mt-2 flex items-center gap-3">
              {store.rating > 0 && (
                <span className="flex items-center gap-1 text-xs text-muted">
                  <Star size={12} className="fill-yellow-400 text-yellow-400" />
                  {store.rating.toFixed(1)} ({store.total_reviews})
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-muted">
                <Clock size={12} />
                {store.is_active ? "Buka" : "Tutup"}
              </span>
            </div>
          </div>
        </div>

        {store.description && (
          <p className="mb-4 text-sm leading-relaxed text-muted">
            {store.description}
          </p>
        )}
      </div>

      {/* Category Tabs */}
      {storeCategories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto border-b border-border px-4 pb-3">
          <button
            onClick={() => setActiveCategory("all")}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium ${
              activeCategory === "all"
                ? "bg-primary text-white"
                : "bg-gray-100 text-secondary"
            }`}
          >
            Semua ({products.length})
          </button>
          {storeCategories.map((cat) => {
            const count = products.filter(
              (p) => p.category_id === cat.id
            ).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-medium ${
                  activeCategory === cat.id
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-secondary"
                }`}
              >
                {cat.name} ({count})
              </button>
            );
          })}
        </div>
      )}

      {/* Products */}
      <div className="px-4 py-4">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="text-4xl">🍽️</span>
            <p className="text-sm text-muted">Belum ada produk tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
