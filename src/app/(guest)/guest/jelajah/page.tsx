"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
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

export default function GuestJelajahPage() {
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [products, setProducts] = useState<ProductWithStore[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">(
    "newest"
  );
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    searchProducts();
  }, [query, activeCategory, sortBy]);

  async function loadCategories() {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");
    if (data) setCategories(data);
  }

  async function searchProducts() {
    setLoading(true);

    let dbQuery = supabase
      .from("products")
      .select("*, store:stores(name)")
      .eq("is_available", true);

    if (query.trim()) {
      dbQuery = dbQuery.ilike("name", `%${query}%`);
    }

    if (activeCategory !== "all") {
      dbQuery = dbQuery.eq("category_id", activeCategory);
    }

    if (sortBy === "price_asc") {
      dbQuery = dbQuery.order("price", { ascending: true });
    } else if (sortBy === "price_desc") {
      dbQuery = dbQuery.order("price", { ascending: false });
    } else {
      dbQuery = dbQuery.order("created_at", { ascending: false });
    }

    const { data } = await dbQuery.limit(50);
    if (data) setProducts(data as unknown as ProductWithStore[]);
    setLoading(false);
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
      <div className="border-b border-border px-4 pb-4 pt-8">
        <h1 className="mb-3 text-xl font-bold text-secondary">Jelajah</h1>
        <div className="flex gap-2">
          <div className="flex flex-1 items-center gap-3 rounded-xl border border-border px-4 py-2.5 focus-within:border-primary">
            <Search size={18} className="text-muted" />
            <input
              type="text"
              placeholder="Cari jajanan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 text-sm placeholder:text-muted/60 focus:outline-none"
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-muted">
                <X size={16} />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilter(!showFilter)}
            className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
              showFilter
                ? "border-primary bg-primary-light text-primary"
                : "border-border text-muted"
            }`}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {showFilter && (
        <div className="border-b border-border bg-gray-50 px-4 py-3">
          <p className="mb-2 text-xs font-medium text-muted">Urutkan</p>
          <div className="flex flex-wrap gap-2">
            {[
              { value: "newest" as const, label: "Terbaru" },
              { value: "price_asc" as const, label: "Harga Terendah" },
              { value: "price_desc" as const, label: "Harga Tertinggi" },
            ].map((opt) => (
              <button
                key={opt.value}
                onClick={() => setSortBy(opt.value)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium ${
                  sortBy === opt.value
                    ? "bg-primary text-white"
                    : "bg-white text-secondary border border-border"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto px-4 py-3">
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

      {/* Results */}
      <div className="px-4 pb-4">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-12 text-center">
            <span className="text-4xl">🔍</span>
            <p className="text-sm text-muted">
              {query
                ? `Tidak ada hasil untuk "${query}"`
                : "Belum ada produk tersedia"}
            </p>
          </div>
        ) : (
          <>
            <p className="mb-3 text-xs text-muted">
              {products.length} produk ditemukan
            </p>
            <div className="grid grid-cols-2 gap-3">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  hrefPrefix="/guest"
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
