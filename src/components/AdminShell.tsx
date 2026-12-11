"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SenseiMascot } from "@/components/SenseiMascot";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import {
  ServerCog,
  KeyRound,
  FileEdit,
  Users,
  Database,
  Bot,
  ShieldAlert,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

interface CurrentUser {
  id: string;
  nama: string;
  role: string;
  jabatan?: string | null;
}

const ADMIN_NAV = [
  { href: "/admin", label: "Status Server & Sistem", icon: ServerCog },
  { href: "/admin/users", label: "Manajemen Akun (3 Peran)", icon: Users },
  { href: "/admin/instrumen", label: "Master Instrumen", icon: FileEdit },
  { href: "/admin/pengaturan-api", label: "API AI & Bot WhatsApp", icon: KeyRound },
  { href: "/admin/penilaian-ai", label: "Rubrik, Bobot & Prompt AI", icon: Bot },
  { href: "/admin/database", label: "Database, Integrasi & Darurat", icon: Database },
  { href: "/admin/log", label: "Audit Trail & Keamanan", icon: ShieldAlert },
];

function getRoleDisplay(role?: string) {
  if (role === "kepala_sekolah") return "Kepala Sekolah";
  if (role === "guru") return "Guru";
  return "Admin IT";
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [unauthError, setUnauthError] = useState(false);

  const asideRef = useRef<HTMLElement>(null);
  const contentWrapRef = useRef<HTMLDivElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setUnauthError(params.get("error") === "unauthorized");
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.user) setUser(d.user);
      })
      .catch(() => {});
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktop(mq.matches);
      if (mq.matches) {
        setSidebarOpen(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const asideEl = asideRef.current as (HTMLElement & { inert: boolean }) | null;
    const contentEl = contentWrapRef.current as
      | (HTMLDivElement & { inert: boolean })
      | null;

    if (asideEl) {
      asideEl.inert = !isDesktop && !sidebarOpen;
    }
    if (contentEl) {
      contentEl.inert = !isDesktop && sidebarOpen;
    }

    if (!isDesktop && sidebarOpen) {
      wasOpenRef.current = true;
      closeBtnRef.current?.focus();

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          setSidebarOpen(false);
        }
      };
      document.addEventListener("keydown", onKeyDown);
      return () => document.removeEventListener("keydown", onKeyDown);
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      openBtnRef.current?.focus();
    }
  }, [isDesktop, sidebarOpen]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const currentPageTitle =
    ADMIN_NAV.find((n) =>
      n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)
    )?.label || "Panel Kendali Supervisi GO SUPERVISI";

  const isMobileDrawerOpen = !isDesktop && sidebarOpen;

  return (
    <div className="min-h-[100dvh] bg-slate-100/90 text-slate-800 flex">
      <a href="#main-content" className="skip-link visually-hidden">
        Langsung ke konten utama
      </a>

      {/* Overlay Mobile */}
      {isMobileDrawerOpen && (
        <div
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      {/* Sidebar Kiri / Mobile Drawer */}
      <aside
        id="admin-sidebar"
        ref={asideRef}
        role={isMobileDrawerOpen ? "dialog" : undefined}
        aria-modal={isMobileDrawerOpen ? true : undefined}
        aria-label={isMobileDrawerOpen ? "Menu navigasi pimpinan" : undefined}
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SenseiMascot size="sm" mood="control" />
              <div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-extrabold uppercase tracking-wider">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                  Konsol Admin IT
                </div>
                <p className="font-display font-bold text-base text-slate-900 leading-tight mt-0.5">
                  GO SUPERVISI Infrastruktur
                </p>
                <p className="text-xs text-slate-600">
                  {getRoleDisplay(user?.role)}
                </p>
              </div>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup menu navigasi"
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Menu Navigasi */}
          <nav aria-label="Pimpinan" className="p-3.5">
            <ul className="space-y-1">
              {ADMIN_NAV.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-bold transition-all ${
                        isActive
                          ? "bg-blue-700 text-white shadow-sm"
                          : "text-slate-700 hover:bg-blue-50 hover:text-blue-800"
                      }`}
                    >
                      <Icon
                        aria-hidden="true"
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-white" : "text-slate-500"
                        }`}
                      />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Footer Sidebar */}
        <div className="p-4 border-t border-slate-100 space-y-3">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
            <SenseiMascot size="sm" mood="happy" />
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800 truncate">
                {user?.nama || "Pimpinan & Admin"}
              </p>
              <p className="text-xs text-slate-600 leading-snug">
                Peran:{" "}
                <span className="font-bold text-blue-700">
                  {getRoleDisplay(user?.role).toUpperCase()}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 bg-rose-50/60 text-rose-800 hover:bg-rose-100 text-xs font-bold transition"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Keluar dari Panel Kendali
          </button>
        </div>
      </aside>

      {/* Area Konten Utama */}
      <div ref={contentWrapRef} className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              ref={openBtnRef}
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileDrawerOpen}
              aria-controls="admin-sidebar"
              className="lg:hidden p-2 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <div>
              <h1 className="font-display font-bold text-slate-900 text-base sm:text-lg">
                {currentPageTitle}
              </h1>
              <p className="text-xs text-slate-600 hidden sm:block">
                GO SUPERVISI — Sistem Informasi Supervisi & Evaluasi Akademik (AI Co-Evaluator & Bot WA)
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <RoleSwitcher currentRole={user?.role} />
            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <span
                className="w-2 h-2 rounded-full bg-emerald-600"
                aria-hidden="true"
              />
              GO SUPERVISI Aktif
            </span>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="p-4 sm:p-8 flex-1 min-w-0">
          {unauthError && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-amber-700" aria-hidden="true" />
                <span>Akses ditolak: Anda hanya berwenang mengakses Konsol Admin IT.</span>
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
      </div>
    </div>
  );
}
