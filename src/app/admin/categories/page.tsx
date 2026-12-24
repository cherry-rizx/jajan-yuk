"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Edit3, X, Check, Tag } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Category } from "@/types/database";

export default function AdminCategoriesPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const [sortOrder, setSortOrder] = useState("0");

  useEffect(() => {
    loadCategories();
  }, []);

  async function loadCategories() {
    const { data } = await supabase
      .from("categories")
      .select("*")
      .order("sort_order");

    if (data) setCategories(data);
    setLoading(false);
  }

  function resetForm() {
    setName("");
    setIcon("");
    setSortOrder("0");
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setName(cat.name);
    setIcon(cat.icon_url || "");
    setSortOrder(cat.sort_order?.toString() || "0");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    if (editingId) {
      const { error: updateErr } = await supabase
        .from("categories")
        .update({
          name,
          icon_url: icon || null,
          sort_order: parseInt(sortOrder) || 0,
        })
        .eq("id", editingId);

      if (updateErr) {
        setError(updateErr.message);
        setSaving(false);
        return;
      }

      setCategories((prev) =>
        prev
          .map((c) =>
            c.id === editingId
              ? { ...c, name, icon_url: icon || null, sort_order: parseInt(sortOrder) || 0 }
              : c
          )
          .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      );
    } else {
      const { data, error: insertErr } = await supabase
        .from("categories")
        .insert({
          name,
          icon_url: icon || null,
          sort_order: parseInt(sortOrder) || 0,
        })
        .select()
        .single();

      if (insertErr) {
        setError(insertErr.message);
        setSaving(false);
        return;
      }

      setCategories((prev) =>
        [...prev, data].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      );
    }

    resetForm();
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("Yakin ingin menghapus kategori ini? Produk dalam kategori ini tidak akan terhapus."))
      return;

    setCategories((prev) => prev.filter((c) => c.id !== id));
    await supabase.from("categories").delete().eq("id", id);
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
        <div>
          <h1 className="text-xl font-bold text-secondary">Kategori</h1>
          <p className="text-sm text-muted">Kelola kategori produk</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
          className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Plus size={16} />
          Tambah
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 rounded-xl border border-border bg-white p-4"
        >
          <h3 className="mb-3 text-sm font-semibold text-secondary">
            {editingId ? "Edit Kategori" : "Tambah Kategori"}
          </h3>

          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-secondary">
              Nama Kategori
            </label>
            <input
              type="text"
              placeholder="Contoh: Makanan Berat"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>

          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-secondary">
                Icon (emoji)
              </label>
              <input
                type="text"
                placeholder="e.g. 🍔"
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-secondary">
                Urutan
              </label>
              <input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                min={0}
                className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={resetForm}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan"}
            </button>
          </div>
        </form>
      )}

      {/* Categories List */}
      {categories.length === 0 ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <Tag size={40} className="mx-auto mb-2 text-muted/30" />
          <p className="text-sm text-muted">Belum ada kategori</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-lg">
                {cat.icon_url || "📦"}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-secondary">{cat.name}</p>
                <p className="text-[10px] text-muted">
                  Urutan: {cat.sort_order || 0}
                </p>
              </div>
              <button
                onClick={() => startEdit(cat)}
                className="rounded-lg p-2 text-muted hover:bg-gray-50 hover:text-primary"
              >
                <Edit3 size={16} />
              </button>
              <button
                onClick={() => handleDelete(cat.id)}
                className="rounded-lg p-2 text-muted hover:bg-red-50 hover:text-danger"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
