"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, MapPin } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Location } from "@/types/database";

export default function AdminLocationsPage() {
  const supabase = createClient();

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    loadLocations();
  }, []);

  async function loadLocations() {
    const { data } = await supabase
      .from("locations")
      .select("*")
      .order("name");

    if (data) setLocations(data);
    setLoading(false);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);

    const { data, error: insertErr } = await supabase
      .from("locations")
      .insert({ name, address: address || null })
      .select()
      .single();

    if (insertErr) {
      setError(insertErr.message);
      setSaving(false);
      return;
    }

    setLocations((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    setName("");
    setAddress("");
    setShowForm(false);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    setLocations((prev) => prev.filter((l) => l.id !== id));
    await supabase.from("locations").delete().eq("id", id);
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
        <h1 className="text-xl font-bold text-secondary">Lokasi Kampus</h1>
        <button
          onClick={() => setShowForm(!showForm)}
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

      {/* Add Form */}
      {showForm && (
        <form
          onSubmit={handleAdd}
          className="mb-4 rounded-xl border border-border bg-white p-4"
        >
          <div className="mb-3">
            <label className="mb-1 block text-sm font-medium text-secondary">
              Nama Lokasi
            </label>
            <input
              type="text"
              placeholder="Contoh: Kampus A - Universitas XYZ"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div className="mb-4">
            <label className="mb-1 block text-sm font-medium text-secondary">
              Alamat (opsional)
            </label>
            <input
              type="text"
              placeholder="Jl. ..."
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full rounded-lg border border-border px-3 py-2.5 text-sm focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      )}

      {/* List */}
      {locations.length === 0 ? (
        <div className="rounded-xl border border-border bg-white py-16 text-center">
          <MapPin size={40} className="mx-auto mb-2 text-muted/30" />
          <p className="text-sm text-muted">Belum ada lokasi</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {locations.map((loc) => (
            <div
              key={loc.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-white px-4 py-3"
            >
              <MapPin size={18} className="text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium text-secondary">
                  {loc.name}
                </p>
                {loc.address && (
                  <p className="text-xs text-muted">{loc.address}</p>
                )}
              </div>
              <button
                onClick={() => handleDelete(loc.id)}
                className="text-muted hover:text-danger"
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
