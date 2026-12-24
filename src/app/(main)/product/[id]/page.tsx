"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Minus, Plus, ShoppingCart, Star } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Product, Store, Review } from "@/types/database";

type ProductDetail = Product & { store: Store };
type ReviewWithProfile = Review & { profiles: { full_name: string } | null };

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<ReviewWithProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadProduct();
  }, [params.id]);

  async function loadProduct() {
    const { data } = await supabase
      .from("products")
      .select("*, store:stores(*)")
      .eq("id", params.id)
      .single();

    if (data) {
      setProduct(data as unknown as ProductDetail);
      const { data: reviewsData } = await supabase
        .from("reviews")
        .select("*, profiles(full_name)")
        .eq("product_id", params.id)
        .order("created_at", { ascending: false })
        .limit(10);
      if (reviewsData) setReviews(reviewsData as unknown as ReviewWithProfile[]);
    }
    setLoading(false);
  }

  async function addToCart() {
    setAdding(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    const { error } = await supabase.from("cart_items").upsert(
      {
        user_id: user.id,
        product_id: product!.id,
        quantity,
        notes: notes || null,
      },
      { onConflict: "user_id,product_id" }
    );

    if (!error) {
      router.push("/cart");
    }
    setAdding(false);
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
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <span className="text-4xl">😕</span>
        <p className="text-sm text-muted">Produk tidak ditemukan</p>
        <button
          onClick={() => router.back()}
          className="text-sm font-medium text-primary"
        >
          Kembali
        </button>
      </div>
    );
  }

  const total = product.price * quantity;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Image */}
      <div className="relative aspect-square bg-gray-100">
        <button
          onClick={() => router.back()}
          className="absolute left-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/80 shadow"
        >
          <ArrowLeft size={20} />
        </button>
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-6xl text-muted/30">
            🍽️
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-start justify-between">
          <h1 className="text-xl font-bold text-secondary">{product.name}</h1>
          <p className="shrink-0 text-xl font-bold text-primary">
            Rp{product.price.toLocaleString("id-ID")}
          </p>
        </div>

        <p className="mb-4 text-sm text-muted">{product.store.name}</p>

        {product.description && (
          <p className="mb-4 text-sm leading-relaxed text-muted">
            {product.description}
          </p>
        )}

        {/* Notes */}
        <div className="mb-4">
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Catatan (opsional)
          </label>
          <textarea
            placeholder="Contoh: tidak pedas, tanpa es..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-3 text-sm font-semibold text-secondary">
              Ulasan ({reviews.length})
            </h3>
            <div className="flex flex-col gap-3">
              {reviews.map((review) => (
                <div
                  key={review.id}
                  className="rounded-xl border border-border p-3"
                >
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium text-secondary">
                      {review.profiles?.full_name || "Anonim"}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={12}
                          className={
                            i < review.rating
                              ? "fill-yellow-400 text-yellow-400"
                              : "text-gray-200"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  {review.comment && (
                    <p className="text-xs leading-relaxed text-muted">
                      {review.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quantity */}
        <div className="mb-6 flex items-center justify-between">
          <span className="text-sm font-medium text-secondary">Jumlah</span>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted hover:bg-gray-50"
            >
              <Minus size={16} />
            </button>
            <span className="w-8 text-center text-base font-semibold text-secondary">
              {quantity}
            </span>
            <button
              onClick={() => setQuantity(quantity + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-primary text-primary hover:bg-primary-light"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="sticky bottom-0 border-t border-border bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm text-muted">Total</span>
          <span className="text-lg font-bold text-primary">
            Rp{total.toLocaleString("id-ID")}
          </span>
        </div>
        <button
          onClick={addToCart}
          disabled={adding || !product.is_available}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
        >
          <ShoppingCart size={18} />
          {adding
            ? "Menambahkan..."
            : !product.is_available
              ? "Produk Habis"
              : "Tambah ke Keranjang"}
        </button>
      </div>
    </div>
  );
}
