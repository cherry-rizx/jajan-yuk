"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Upload, X, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category, Product } from "@/types/database";

export default function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const [catRes, productRes] = await Promise.all([
      supabase.from("categories").select("*").order("sort_order"),
      supabase.from("products").select("*").eq("id", id).single(),
    ]);

    if (catRes.data) setCategories(catRes.data);

    if (productRes.data) {
      const p = productRes.data as Product;
      setName(p.name);
      setDescription(p.description || "");
      setPrice(p.price.toString());
      setCategoryId(p.category_id);
      setExistingImageUrl(p.image_url);
      if (p.image_url) setImagePreview(p.image_url);
    }

    setLoading(false);
  }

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

    setSaving(true);

    let imageUrl = existingImageUrl;

    if (imageFile) {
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
        setError("Toko tidak ditemukan");
        setSaving(false);
        return;
      }

      const ext = imageFile.name.split(".").pop();
      const path = `products/${store.id}/${Date.now()}.${ext}`;

      const { error: uploadErr } = await supabase.storage
        .from("documents")
        .upload(path, imageFile);

      if (uploadErr) {
        setError("Gagal upload gambar: " + uploadErr.message);
        setSaving(false);
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(path);
      imageUrl = publicUrl;
    }

    const { error: updateErr } = await supabase
      .from("products")
      .update({
        category_id: categoryId,
        name,
        description: description || null,
        price: parseInt(price),
        image_url: imageUrl,
      })
      .eq("id", id);

    if (updateErr) {
      setError("Gagal menyimpan: " + updateErr.message);
      setSaving(false);
      return;
    }

    router.push("/seller/products");
  }

  async function handleDelete() {
    if (!confirm("Yakin ingin menghapus produk ini?")) return;
    setDeleting(true);

    const { error } = await supabase.from("products").delete().eq("id", id);

    if (error) {
      setError("Gagal menghapus: " + error.message);
      setDeleting(false);
      return;
    }

    router.push("/seller/products");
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
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()}>
            <ArrowLeft size={22} className="text-secondary" />
          </button>
          <h1 className="text-xl font-bold text-secondary">Edit Produk</h1>
        </div>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-danger hover:bg-red-50 disabled:opacity-50"
        >
          <Trash2 size={16} />
          {deleting ? "Menghapus..." : "Hapus"}
        </button>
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
                  setExistingImageUrl(null);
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
          disabled={saving}
          className="rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan Perubahan"}
        </button>
      </form>
    </div>
  );
}
