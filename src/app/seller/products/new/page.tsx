"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/types/database";

export default function NewProductPage() {
  const router = useRouter();
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    supabase
      .from("categories")
      .select("*")
      .order("sort_order")
      .then(({ data }) => {
        if (data) setCategories(data);
      });
  }, []);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5MB");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!categoryId) {
      setError("Pilih kategori");
      return;
    }

    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    // Get store
    const { data: store } = await supabase
      .from("stores")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!store) {
      setError("Buat toko terlebih dahulu");
      setLoading(false);
      return;
    }

    let imageUrl: string | null = null;

    // Upload image
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const path = `products/${store.id}/${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("documents")
        .upload(path, imageFile);

      if (uploadErr) {
        setError("Gagal upload gambar: " + uploadErr.message);
        setLoading(false);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(path);
      imageUrl = publicUrl;
    }

    // Create product
    const { error: insertErr } = await supabase.from("products").insert({
      store_id: store.id,
      category_id: categoryId,
      name,
      description: description || null,
      price: parseInt(price),
      image_url: imageUrl,
    });

    if (insertErr) {
      setError("Gagal menambah produk: " + insertErr.message);
      setLoading(false);
      return;
    }

    router.push("/seller/products");
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-3">
        <button onClick={() => router.back()}>
          <ArrowLeft size={22} className="text-secondary" />
        </button>
        <h1 className="text-xl font-bold text-secondary">Tambah Produk</h1>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 rounded-xl border border-border bg-white p-4"
      >
        {/* Image */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Foto Produk
          </label>
          {imagePreview ? (
            <div className="relative rounded-xl border border-border p-2">
              <img
                src={imagePreview}
                alt="Preview"
                className="h-48 w-full rounded-lg object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageFile(null);
                  setImagePreview("");
                }}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow"
              >
                <X size={14} className="text-danger" />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border py-8 hover:border-primary hover:bg-primary-light">
              <Upload size={28} className="text-muted" />
              <span className="text-xs font-medium text-secondary">
                Upload foto produk
              </span>
              <span className="text-[10px] text-muted">
                JPG, PNG — Maks. 5MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Nama Produk
          </label>
          <input
            type="text"
            placeholder="Contoh: Nasi Goreng Spesial"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Category */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Kategori
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            required
            className="w-full rounded-xl border border-border px-4 py-3 text-sm text-secondary focus:border-primary focus:outline-none"
          >
            <option value="">Pilih Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* Price */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Harga (Rp)
          </label>
          <input
            type="number"
            placeholder="Contoh: 15000"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            min={0}
            className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </div>

        {/* Description */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-secondary">
            Deskripsi (opsional)
          </label>
          <textarea
            placeholder="Deskripsikan produk kamu..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan Produk"}
        </button>
      </form>
    </div>
  );
}
