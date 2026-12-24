"use client";

import { useState, useEffect, use } from "react";
import { ArrowLeft, Store as StoreIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Product, Store, Category } from "@/types/database";
import Link from "next/link";

type ProductDetail = Product & {
  store: Pick<Store, "id" | "name" | "logo_url">;
  category: Pick<Category, "name">;
};

export default function GuestProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduct();
  }, []);

  async function loadProduct() {
    const { data } = await supabase
      .from("products")
      .select("*, store:stores(id, name, logo_url), category:categories(name)")
      .eq("id", id)
      .single();

    if (data) setProduct(data as unknown as ProductDetail);
    setLoading(false);
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 px-4">
        <p className="text-sm text-muted">Produk tidak ditemukan</p>
        <button
          onClick={() => router.back()}
          className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white"
        >
          Kembali
        </button>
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
      <div className="relative">
        <button
          onClick={() => router.back()}
          className="absolute left-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow"
        >
          <ArrowLeft size={20} className="text-secondary" />
        </button>

        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-72 w-full object-cover"
          />
        ) : (
          <div className="flex h-72 items-center justify-center bg-gray-100 text-6xl">
            🍽️
          </div>
        )}
      </div>

      <div className="px-4 py-4">
        {/* Category */}
        <span className="mb-2 inline-block rounded-full bg-primary-light px-3 py-1 text-[10px] font-medium text-primary">
          {product.category?.name}
        </span>

        {/* Name & Price */}
        <h1 className="mb-1 text-xl font-bold text-secondary">
          {product.name}
        </h1>
        <p className="mb-4 text-lg font-bold text-primary">
          Rp{product.price.toLocaleString("id-ID")}
        </p>

        {/* Store */}
        <div className="mb-4 flex items-center gap-3 rounded-xl border border-border p-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-light">
            {product.store?.logo_url ? (
              <img
                src={product.store.logo_url}
                alt={product.store.name}
                className="h-full w-full rounded-full object-cover"
              />
            ) : (
              <StoreIcon size={18} className="text-primary" />
            )}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-secondary">
              {product.store?.name}
            </p>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="mb-6">
            <h3 className="mb-1 text-sm font-semibold text-secondary">
              Deskripsi
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              {product.description}
            </p>
          </div>
        )}

        {/* CTA */}
        <Link
          href="/register"
          className="block w-full rounded-xl bg-primary py-3.5 text-center text-sm font-semibold text-white"
        >
          Daftar untuk Memesan
        </Link>
        <Link
          href="/login"
          className="mt-2 block w-full rounded-xl border border-border py-3.5 text-center text-sm font-medium text-muted"
        >
          Sudah punya akun? Masuk
        </Link>
      </div>
    </div>
  );
}
