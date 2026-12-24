"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, CreditCard, Upload, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Step = "account" | "verification";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState<Step>("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Account fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Verification fields
  const [nim, setNim] = useState("");
  const [ktmFile, setKtmFile] = useState<File | null>(null);
  const [ktmPreview, setKtmPreview] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  function handleKtmUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5MB");
      return;
    }

    setKtmFile(file);
    setKtmPreview(URL.createObjectURL(file));
    setError("");
  }

  function handleNextStep(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter");
      return;
    }
    if (password !== confirmPassword) {
      setError("Kata sandi tidak cocok");
      return;
    }

    setStep("verification");
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!ktmFile) {
      setError("Upload foto KTM terlebih dahulu");
      return;
    }
    if (!agreedToTerms) {
      setError("Kamu harus menyetujui Syarat & Ketentuan");
      return;
    }

    setLoading(true);

    // 1. Sign up
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      setError("Gagal membuat akun");
      setLoading(false);
      return;
    }

    // 2. Upload KTM
    const fileExt = ktmFile.name.split(".").pop();
    const filePath = `ktm/${userId}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(filePath, ktmFile);

    if (uploadError) {
      setError("Gagal upload KTM: " + uploadError.message);
      setLoading(false);
      return;
    }

    // 3. Create profile
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      full_name: fullName,
      nim,
      ktm_url: filePath,
      role: "buyer",
      status: "pending",
    });

    if (profileError) {
      setError("Gagal membuat profil: " + profileError.message);
      setLoading(false);
      return;
    }

    // Success — redirect to pending page
    router.push("/register/pending");
  }

  return (
    <div className="flex flex-col items-center">
      {/* Logo */}
      <div className="mb-6 flex flex-col items-center gap-2">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">
          JY
        </div>
        <h1 className="text-2xl font-bold text-secondary">Jajan Yuk</h1>
      </div>

      {/* Step Indicator */}
      <div className="mb-6 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
              step === "account"
                ? "bg-primary text-white"
                : "bg-primary text-white"
            }`}
          >
            {step === "verification" ? <Check size={16} /> : "1"}
          </div>
          <span className="text-sm font-medium text-secondary">Akun</span>
        </div>
        <div className="h-px w-8 bg-border" />
        <div className="flex items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
              step === "verification"
                ? "bg-primary text-white"
                : "bg-gray-200 text-muted"
            }`}
          >
            2
          </div>
          <span
            className={`text-sm font-medium ${
              step === "verification" ? "text-secondary" : "text-muted"
            }`}
          >
            Verifikasi
          </span>
        </div>
      </div>

      {/* Form Card */}
      <div className="w-full rounded-2xl bg-white p-6 shadow-sm">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        {step === "account" ? (
          <>
            <h2 className="mb-1 text-xl font-semibold text-secondary">
              Buat Akun
            </h2>
            <p className="mb-6 text-sm text-muted">
              Isi data akun kamu untuk mendaftar
            </p>

            <form onSubmit={handleNextStep} className="flex flex-col gap-4">
              {/* Nama Lengkap */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  Nama Lengkap
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 focus-within:border-primary">
                  <User size={18} className="text-muted" />
                  <input
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="flex-1 text-sm placeholder:text-muted/60"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  Email
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 focus-within:border-primary">
                  <Mail size={18} className="text-muted" />
                  <input
                    type="email"
                    placeholder="Masukkan email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="flex-1 text-sm placeholder:text-muted/60"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  Kata Sandi
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 focus-within:border-primary">
                  <Lock size={18} className="text-muted" />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimal 6 karakter"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="flex-1 text-sm placeholder:text-muted/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-muted"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  Konfirmasi Kata Sandi
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 focus-within:border-primary">
                  <Lock size={18} className="text-muted" />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Ulangi kata sandi"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="flex-1 text-sm placeholder:text-muted/60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-muted"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
              >
                Lanjut
              </button>
            </form>
          </>
        ) : (
          <>
            <h2 className="mb-1 text-xl font-semibold text-secondary">
              Verifikasi Mahasiswa
            </h2>
            <p className="mb-6 text-sm text-muted">
              Upload NIM dan foto KTM untuk verifikasi
            </p>

            <form onSubmit={handleRegister} className="flex flex-col gap-4">
              {/* NIM */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  NIM (Nomor Induk Mahasiswa)
                </label>
                <div className="flex items-center gap-3 rounded-xl border border-border px-4 py-3 focus-within:border-primary">
                  <CreditCard size={18} className="text-muted" />
                  <input
                    type="text"
                    placeholder="Masukkan NIM"
                    value={nim}
                    onChange={(e) => setNim(e.target.value)}
                    required
                    className="flex-1 text-sm placeholder:text-muted/60"
                  />
                </div>
              </div>

              {/* Upload KTM */}
              <div>
                <label className="mb-1.5 block text-sm font-medium text-secondary">
                  Foto KTM
                </label>
                {ktmPreview ? (
                  <div className="relative rounded-xl border border-border p-2">
                    <img
                      src={ktmPreview}
                      alt="Preview KTM"
                      className="w-full rounded-lg object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setKtmFile(null);
                        setKtmPreview("");
                      }}
                      className="absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-danger shadow"
                    >
                      Hapus
                    </button>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border px-4 py-8 transition-colors hover:border-primary hover:bg-primary-light">
                    <Upload size={32} className="text-muted" />
                    <div className="text-center">
                      <p className="text-sm font-medium text-secondary">
                        Tap untuk upload foto KTM
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        JPG, PNG — Maks. 5MB
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/jpeg,image/png"
                      onChange={handleKtmUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Terms */}
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-primary"
                />
                <span className="text-sm text-muted">
                  Saya menyetujui{" "}
                  <Link href="/terms" className="font-medium text-primary">
                    Syarat & Ketentuan
                  </Link>{" "}
                  dan{" "}
                  <Link href="/privacy" className="font-medium text-primary">
                    Kebijakan Privasi
                  </Link>
                </span>
              </label>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep("account");
                    setError("");
                  }}
                  className="flex-1 rounded-xl border border-border py-3.5 text-sm font-semibold text-secondary transition-colors hover:bg-gray-50"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
                >
                  {loading ? "Memproses..." : "Daftar"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* Login Link */}
      <p className="mt-6 text-sm text-muted">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-primary">
          Masuk
        </Link>
      </p>
    </div>
  );
}
