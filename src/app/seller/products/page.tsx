"use client";

import { useState, useEffect } from "react";
import { Plus, Edit, ToggleLeft, ToggleRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import type { Product, Category } from "@/types/database";

type ProductWithCategory = Product & { category: Pick<Category, "name"> };

export default function SellerProductsPage() {
  const supabase = createClient();

  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!store) {
      setLoading(false);
      return;
    }

    const { data } = await supabase
      .from("products")
      .select("*, category:categories(name)")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false });

    if (data) setProducts(data as unknown as ProductWithCategory[]);
    setLoading(false);
  }

  async function toggleAvailability(id: string, current: boolean) {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, is_available: !current } : p
      )
    );
    await supabase
      .from("products")
      .update({ is_available: !current })
      .eq("id", id);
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
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-bold text-secondary">Produk Saya</h1>
        <Link
          href="/seller/products/new"
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} />
          Tambah
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-white py-16 text-center">
          <span className="text-4xl">🍽️</span>
          <p className="text-sm text-muted">Belum ada produk</p>
          <Link
            href="/seller/products/new"
            className="text-sm font-medium text-primary"
          >
            Tambah produk pertama
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-white p-3"
            >
              <div className="h-16 w-16 shrink-0 rounded-lg bg-gray-100">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="h-full w-full rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xl text-muted/30">
                    🍽️
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-medium text-secondary">
                  {product.name}
                </h3>
                <p className="text-xs text-muted">{product.category.name}</p>
                <p className="text-sm font-bold text-primary">
                  Rp{product.price.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    toggleAvailability(product.id, product.is_available)
                  }
                  title={product.is_available ? "Nonaktifkan" : "Aktifkan"}
                >
                  {product.is_available ? (
                    <ToggleRight size={28} className="text-success" />
                  ) : (
                    <ToggleLeft size={28} className="text-muted" />
                  )}
                </button>
                <Link
                  href={`/seller/products/${product.id}`}
                  className="rounded-lg border border-border p-2 text-muted hover:bg-gray-50"
                >
                  <Edit size={16} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
