import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

async function AuthRedirect() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (profile?.role === "admin") redirect("/admin");
    if (profile?.role === "seller") redirect("/seller");
    redirect("/beranda");
  }

  return null;
}

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-primary-light px-4">
      <Suspense fallback={null}>
        <AuthRedirect />
      </Suspense>

      <div className="flex w-full max-w-[393px] flex-col items-center">
        {/* Logo */}
        <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-2xl bg-primary text-4xl font-bold text-white">
          JY
        </div>
        <h1 className="mb-2 text-3xl font-bold text-secondary">Jajan Yuk</h1>
        <p className="mb-12 text-center text-sm text-muted">
          Marketplace jajanan kampus favoritmu
        </p>

        {/* CTA Buttons */}
        <div className="flex w-full flex-col gap-3">
          <Link
            href="/login"
            className="block w-full rounded-xl bg-primary py-3.5 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-dark"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="block w-full rounded-xl border-2 border-primary py-3.5 text-center text-sm font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
          >
            Daftar
          </Link>
          <Link
            href="/guest"
            className="block w-full rounded-xl border border-border py-3.5 text-center text-sm font-semibold text-muted transition-colors hover:bg-white"
          >
            Jelajahi sebagai Tamu
          </Link>
        </div>
      </div>
    </div>
  );
}
