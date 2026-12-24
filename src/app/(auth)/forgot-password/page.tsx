"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, ArrowLeft, CheckCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100">
          <CheckCircle size={48} className="text-success" />
        </div>
        <h1 className="mb-2 text-2xl font-bold text-secondary">Email Terkirim</h1>
        <p className="mb-8 text-sm leading-relaxed text-muted">
          Kami sudah mengirimkan link untuk mengatur ulang kata sandi ke{" "}
          <span className="font-medium text-secondary">{email}</span>. Cek inbox
          atau folder spam kamu.
        </p>
        <Link
          href="/login"
          className="block w-full rounded-xl bg-primary py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
        >
          Kembali ke Halaman Masuk
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <div className="mb-6 flex flex-col items-center gap-2">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-3xl font-bold text-white">
          JY
        </div>
      </div>

      <div className="w-full rounded-2xl bg-white p-6 shadow-sm">
        <Link
          href="/login"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-secondary"
        >
          <ArrowLeft size={16} />
          Kembali
        </Link>

        <h2 className="mb-1 text-xl font-semibold text-secondary">
          Lupa Kata Sandi
        </h2>
        <p className="mb-6 text-sm text-muted">
          Masukkan email yang terdaftar, kami akan kirimkan link untuk reset kata
          sandi.
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:opacity-50"
          >
            {loading ? "Mengirim..." : "Kirim Link Reset"}
          </button>
        </form>
      </div>
    </div>
  );
}
