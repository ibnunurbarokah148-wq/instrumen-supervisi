"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  FileEdit,
  Award,
  PenLine,
  History,
  UserCircle,
  FolderCheck,
  LogOut,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { SenseiMascot } from "@/components/SenseiMascot";
import { RoleSwitcher } from "@/components/RoleSwitcher";

interface CurrentUser {
  id: string;
  nama: string;
  role: string;
  jabatan?: string | null;
  unitKerja?: string | null;
}

const NAV_ITEMS = [
  { href: "/guru", label: "Beranda", icon: Home },
  { href: "/guru/perangkat", label: "Perangkat", icon: FolderCheck },
  { href: "/guru/isi", label: "Instrumen", icon: FileEdit },
  { href: "/guru/hasil", label: "Hasil", icon: Award },
  { href: "/guru/refleksi", label: "Refleksi", icon: PenLine },
  { href: "/guru/riwayat", label: "Riwayat", icon: History },
  { href: "/guru/profil", label: "Profil", icon: UserCircle },
];

export function GuruShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [unauthError, setUnauthError] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUnauthError(params.get("error") === "unauthorized");
  }, [pathname]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <div className="min-h-[100dvh] bg-slate-50 pb-[calc(5.5rem+env(safe-area-inset-bottom,0px))] sm:pb-8">
      <a href="#main-content" className="skip-link visually-hidden">
        Langsung ke konten utama
      </a>

      {/* Header Utama Portal Pendidik GO SUPERVISI */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <Link href="/guru" className="flex items-center gap-2.5 group">
            <SenseiMascot size="sm" mood="happy" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-extrabold text-sm sm:text-base text-slate-900">
                  GO SUPERVISI — Portal Pendidik
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  Resmi
                </span>
              </div>
              <p className="text-xs text-slate-600 font-medium">
                {user
                  ? `${user.nama} • ${user.jabatan || "Guru Mata Pelajaran"}`
                  : "Sistem Informasi Supervisi & Evaluasi Akademik"}
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <div className="hidden md:block">
              <RoleSwitcher currentRole={user?.role || "guru"} />
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Keluar dari akun"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-rose-50 hover:border-rose-300 text-xs font-bold text-slate-700 hover:text-rose-800 transition"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>

        {/* Role Switcher Bar untuk layar mobile / tablet */}
        <div className="md:hidden border-t border-slate-100 px-3 py-1.5 bg-slate-50/80 flex justify-center">
          <RoleSwitcher currentRole={user?.role || "guru"} />
        </div>

        {/* Desktop Sub-Navbar */}
        <nav aria-label="Utama" className="hidden sm:block border-t border-slate-100 bg-white">
          <ul className="max-w-5xl mx-auto px-4 flex flex-wrap items-center gap-1 py-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/guru"
                  ? pathname === "/guru"
                  : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                      active
                        ? "bg-blue-700 text-white shadow-sm"
                        : "text-slate-700 hover:text-slate-900 hover:bg-slate-100"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </header>

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="max-w-5xl mx-auto px-4 py-6">
        {unauthError && (
          <div
            role="alert"
            className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
              <span>Akses ditolak: Anda hanya berwenang mengakses Portal Guru.</span>
            </div>
            <button
              type="button"
              onClick={() => setUnauthError(false)}
              className="text-xs font-bold underline hover:no-underline"
            >
              Tutup
            </button>
          </div>
        )}
        {children}
      </main>

      {/* Bottom Tab Navigation (Mobile) */}
      <nav
        aria-label="Bawah"
        className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] shadow-[0_-4px_20px_rgba(15,23,42,0.06)]"
      >
        <ul className="flex items-center justify-around overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/guru"
                ? pathname === "/guru"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    active
                      ? "text-blue-700 bg-blue-50"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon
                    aria-hidden="true"
                    className={`w-4 h-4 ${active ? "text-blue-700" : ""}`}
                  />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
