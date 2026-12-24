"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, QrCode, Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Store, Location } from "@/types/database";

export default function SellerStorePage() {
  const router = useRouter();
  const supabase = createClient();

  const [store, setStore] = useState<Store | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form fields
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [locationId, setLocationId] = useState("");

  // QRIS
  const [qrisFile, setQrisFile] = useState<File | null>(null);
  const [qrisPreview, setQrisPreview] = useState("");

  // Logo
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [storeRes, locRes] = await Promise.all([
      supabase
        .from("stores")
        .select("*")
        .eq("owner_id", user.id)
        .single(),
      supabase.from("locations").select("*").order("name"),
    ]);

    if (storeRes.data) {
      const s = storeRes.data;
      setStore(s);
      setName(s.name);
      setDescription(s.description || "");
      setLocationId(s.location_id || "");
      if (s.logo_url) setLogoPreview(s.logo_url);
    }

    if (locRes.data) setLocations(locRes.data);
    setLoading(false);
  }

  function handleFileChange(
    e: React.ChangeEvent<HTMLInputElement>,
    type: "qris" | "logo"
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5MB");
      return;
    }

    const preview = URL.createObjectURL(file);
    if (type === "qris") {
      setQrisFile(file);
      setQrisPreview(preview);
    } else {
      setLogoFile(file);
      setLogoPreview(preview);
    }
    setError("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    let logoUrl = store?.logo_url || null;
    let qrisUrl = store?.qris_url || null;

    // Upload logo
    if (logoFile) {
      const ext = logoFile.name.split(".").pop();
      const path = `stores/${user.id}/logo.${ext}`;
      await supabase.storage.from("documents").upload(path, logoFile, {
        upsert: true,
      });
      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(path);
      logoUrl = publicUrl;
    }

    // Upload QRIS
    if (qrisFile) {
      const ext = qrisFile.name.split(".").pop();
      const path = `stores/${user.id}/qris.${ext}`;
      await supabase.storage.from("documents").upload(path, qrisFile, {
        upsert: true,
      });
      const {
        data: { publicUrl },
      } = supabase.storage.from("documents").getPublicUrl(path);
      qrisUrl = publicUrl;
    }

    const storeData = {
      name,
      description: description || null,
      location_id: locationId || null,
      logo_url: logoUrl,
      qris_url: qrisUrl,
      qris_valid: qrisFile ? false : store?.qris_valid ?? false,
    };

    if (store) {
      // Update
      const { error: updateErr } = await supabase
        .from("stores")
        .update(storeData)
        .eq("id", store.id);

      if (updateErr) {
        setError("Gagal update toko: " + updateErr.message);
        setSaving(false);
        return;
      }
    } else {
      // Create
      const { error: insertErr } = await supabase.from("stores").insert({
        ...storeData,
        owner_id: user.id,
        is_active: false,
      });

      if (insertErr) {
        setError("Gagal membuat toko: " + insertErr.message);
        setSaving(false);
        return;
      }
    }

    setSuccess("Toko berhasil disimpan!");
    setSaving(false);

    if (!store) {
      router.push("/seller");
    }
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
      <h1 className="mb-6 text-xl font-bold text-secondary">
        {store ? "Pengaturan Toko" : "Buat Toko Baru"}
      </h1>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Basic Info */}
        <div className="rounded-xl border border-border bg-white p-4">
          <h2 className="mb-4 text-sm font-semibold text-secondary">
            Informasi Toko
          </h2>

          {/* Logo */}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium text-secondary">
              Logo Toko
            </label>
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-2xl text-muted/30">
                    🏪
                  </div>
                )}
              </div>
              <label className="cursor-pointer rounded-lg border border-border px-4 py-2 text-xs font-medium text-secondary hover:bg-gray-50">
                Pilih Gambar
                <input
                  type="file"
                  accept="image/jpeg,image/png"
                  onChange={(e) => handleFileChange(e, "logo")}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Name */}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium text-secondary">
              Nama Toko
            </label>
            <input
              type="text"
              placeholder="Contoh: Warung Bu Ani"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="mb-1.5 block text-sm font-medium text-secondary">
              Deskripsi (opsional)
            </label>
            <textarea
              placeholder="Ceritakan tentang toko kamu..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-xl border border-border px-4 py-3 text-sm placeholder:text-muted/60 focus:border-primary focus:outline-none"
            />
          </div>

          {/* Location */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-secondary">
              Lokasi
            </label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="w-full rounded-xl border border-border px-4 py-3 text-sm text-secondary focus:border-primary focus:outline-none"
            >
              <option value="">Pilih Lokasi</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* QRIS */}
        <div className="rounded-xl border border-border bg-white p-4">
          <div className="mb-4 flex items-center gap-2">
            <QrCode size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-secondary">
              QRIS Pembayaran
            </h2>
          </div>
          <p className="mb-4 text-xs text-muted">
            Upload gambar QRIS statis toko kamu. Buyer akan scan QRIS ini untuk
            membayar pesanan.
          </p>

          {qrisPreview || store?.qris_url ? (
            <div className="relative rounded-xl border border-border p-2">
              <img
                src={qrisPreview || store?.qris_url || ""}
                alt="QRIS"
                className="mx-auto max-h-64 rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  setQrisFile(null);
                  setQrisPreview("");
                }}
                className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow"
              >
                <X size={14} className="text-danger" />
              </button>
              {store?.qris_valid && !qrisFile && (
                <p className="mt-2 text-center text-xs text-success">
                  QRIS Tervalidasi
                </p>
              )}
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border py-8 hover:border-primary hover:bg-primary-light">
              <Upload size={28} className="text-muted" />
              <span className="text-xs font-medium text-secondary">
                Upload gambar QRIS
              </span>
              <span className="text-[10px] text-muted">
                JPG, PNG — Maks. 5MB
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                onChange={(e) => handleFileChange(e, "qris")}
                className="hidden"
              />
            </label>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-50"
        >
          <Save size={16} />
          {saving
            ? "Menyimpan..."
            : store
              ? "Simpan Perubahan"
              : "Buat Toko"}
        </button>
      </form>
    </div>
  );
}
