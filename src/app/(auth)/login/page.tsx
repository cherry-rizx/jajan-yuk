"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const authError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    authError === "auth" ? "Verifikasi gagal. Silakan coba lagi." : ""
  );

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(
        error.message === "Invalid login credentials"
          ? "Email atau kata sandi salah"
          : error.message
      );
      setLoading(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex flex-col items-center">
      {/* Logo */}
      <div className="mb-8 flex flex-col items-center gap-2">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">
          JY
        </div>
        <h1 className="text-2xl font-bold text-secondary">Jajan Yuk</h1>
      </div>

      {/* Form Card */}
      <div className="w-full rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-1 text-xl font-semibold text-secondary">Masuk</h2>
        <p className="mb-6 text-sm text-muted">
          Masuk ke akun kamu untuk melanjutkan
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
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
                placeholder="Masukkan kata sandi"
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

          {/* Lupa Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-primary"
            >
              Lupa Kata Sandi?
            </Link>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
          >
            {loading ? "Memproses..." : "Masuk"}
          </button>
        </form>

        {/* Divider */}
        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted">atau</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        {/* Guest */}
        <Link
          href="/guest"
          className="block w-full rounded-xl border border-border py-3.5 text-center text-sm font-semibold text-secondary transition-colors hover:bg-gray-50"
        >
          Jelajahi sebagai Tamu
        </Link>
      </div>

      {/* Register Link */}
      <p className="mt-6 text-sm text-muted">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-primary">
          Daftar
        </Link>
      </p>
    </div>
  );
}
