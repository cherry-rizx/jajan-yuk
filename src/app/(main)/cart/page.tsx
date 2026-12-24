"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Trash2, ShoppingCart } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { CartItem, Product, Store } from "@/types/database";
import Link from "next/link";

type CartItemWithProduct = CartItem & {
  product: Product & { store: Pick<Store, "id" | "name"> };
};

export default function CartPage() {
  const router = useRouter();
  const supabase = createClient();

  const [items, setItems] = useState<CartItemWithProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    const { data } = await supabase
      .from("cart_items")
      .select("*, product:products(*, store:stores(id, name))")
      .order("created_at", { ascending: false });

    if (data) setItems(data as unknown as CartItemWithProduct[]);
    setLoading(false);
  }

  async function updateQuantity(id: string, quantity: number) {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
    await supabase.from("cart_items").update({ quantity }).eq("id", id);
  }

  async function removeItem(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
    await supabase.from("cart_items").delete().eq("id", id);
  }

  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="border-b border-border px-4 pb-4 pt-12">
        <h1 className="text-xl font-bold text-secondary">Keranjang</h1>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-4">
          <ShoppingCart size={48} className="text-muted/30" />
          <p className="text-sm text-muted">Keranjang masih kosong</p>
          <Link
            href="/beranda"
            className="rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <>
          {/* Items */}
          <div className="flex-1 px-4 py-4">
            <div className="flex flex-col gap-4">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-3 rounded-xl border border-border p-3"
                >
                  <div className="h-20 w-20 shrink-0 rounded-lg bg-gray-100">
                    {item.product.image_url ? (
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="h-full w-full rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-2xl text-muted/30">
                        🍽️
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col">
                    <h3 className="text-sm font-medium text-secondary line-clamp-1">
                      {item.product.name}
                    </h3>
                    <p className="text-xs text-muted">
                      {item.product.store.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-primary">
                      Rp{item.product.price.toLocaleString("id-ID")}
                    </p>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity - 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-muted"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="text-sm font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-primary text-primary"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-muted hover:text-danger"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom */}
          <div className="sticky bottom-16 border-t border-border bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-muted">
                Total ({items.reduce((s, i) => s + i.quantity, 0)} item)
              </span>
              <span className="text-lg font-bold text-primary">
                Rp{total.toLocaleString("id-ID")}
              </span>
            </div>
            <Link
              href="/checkout"
              className="block w-full rounded-xl bg-primary py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
            >
              Pesan Sekarang
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
