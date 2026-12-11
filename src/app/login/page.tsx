"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SenseiMascot } from "@/components/SenseiMascot";
import { RoleSwitcher } from "@/components/RoleSwitcher";
import {
  ShieldCheck,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Guru", email: "budi@sekolah.sch.id", pass: "guru123" },
  { label: "Kepsek", email: "kepsek@sekolah.sch.id", pass: "admin123" },
  { label: "Admin IT", email: "admin@sekolah.sch.id", pass: "admin123" },
];

export default function UnifiedLoginPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"login" | "register">("login");
  const [identifier, setIdentifier] = useState("budi@sekolah.sch.id");
  const [password, setPassword] = useState("guru123");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "unauthorized") {
      setError("Akses ditolak: Anda dialihkan ke portal sesuai peran resmi Anda.");
    }
  }, []);

  // Form daftar mandiri
  const [regNama, setRegNama] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regNip, setRegNip] = useState("");
  const [regMapel, setRegMapel] = useState("");
  const [regWA, setRegWA] = useState("");
  const [regPassword, setRegPassword] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk ke sistem.");
        setLoading(false);
        return;
      }
      router.push(data.redirectTo || "/guru");
      router.refresh();
    } catch {
      setError("Gagal menghubungi server.");
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama: regNama,
          email: regEmail,
          nip: regNip,
          mapel: regMapel,
          nomorWA: regWA,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        setLoading(false);
        return;
      }
      setSuccessMsg(data.message);
      setLoading(false);
      setRegNama("");
      setRegEmail("");
      setRegNip("");
      setRegMapel("");
      setRegWA("");
      setRegPassword("");
    } catch {
      setError("Gagal menghubungi server.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-blue-50/40 to-emerald-50/30 flex flex-col justify-center items-center p-4 sm:p-6">
      <main className="w-full max-w-md">
        <div className="text-center mb-5">
          <div className="inline-flex justify-center mb-2">
            <SenseiMascot size="md" mood="happy" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
            Portal Masuk Terpadu • 3 Peran Resmi
          </div>
          <h1 className="font-display font-extrabold text-2xl text-slate-900 mt-2">
            Masuk ke GO SUPERVISI
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Satu gerbang masuk untuk Guru, Kepala Sekolah, dan Admin IT. Anda
            otomatis diarahkan ke workspace sesuai peran.
          </p>
        </div>

        {/* Kartu Utama */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 sm:p-7">
          {/* Tab Switcher */}
          <div
            role="group"
            aria-label="Pilih mode autentikasi"
            className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-2xl mb-5"
          >
            <button
              type="button"
              aria-pressed={tab === "login"}
              onClick={() => {
                setTab("login");
                setError("");
                setSuccessMsg("");
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                tab === "login"
                  ? "bg-white text-blue-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              Masuk Akun
            </button>
            <button
              type="button"
              aria-pressed={tab === "register"}
              onClick={() => {
                setTab("register");
                setError("");
                setSuccessMsg("");
              }}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition ${
                tab === "register"
                  ? "bg-white text-emerald-700 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Daftar Akun Guru
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-start gap-2"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Email atau NIP
                </label>
                <input
                  id="login-identifier"
                  name="identifier"
                  type="text"
                  required
                  autoComplete="username"
                  spellCheck={false}
                  autoCapitalize="none"
                  autoCorrect="off"
                  enterKeyHint="next"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Contoh: budi@sekolah.sch.id atau NIP"
                  className="w-full px-4 py-3 rounded-2xl border border-slate-400 bg-slate-50/60 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus:bg-white transition"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-slate-700 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    name="password"
                    type={showPass ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    enterKeyHint="done"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    className="w-full px-4 py-3 rounded-2xl border border-slate-400 bg-slate-50/60 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 focus:bg-white transition pr-11"
                  />
                  <button
                    type="button"
                    aria-pressed={showPass}
                    aria-label={showPass ? "Sembunyikan password" : "Tampilkan password"}
                    onClick={() => setShowPass((v) => !v)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-600 hover:text-slate-900"
                  >
                    {showPass ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm disabled:opacity-50 transition"
              >
                {loading ? "Sedang Memeriksa Sesi..." : "Masuk ke Sistem GO SUPERVISI"}
              </button>

              {process.env.NEXT_PUBLIC_HIDE_DEMO_SWITCHER !== "true" && (
                <div className="pt-3 border-t border-slate-100 text-center space-y-2.5">
                  <p className="text-xs font-bold text-slate-600">
                    Akses Cepat Demo 3 Peran
                  </p>
                  <div className="flex flex-wrap justify-center gap-1.5">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => {
                          setIdentifier(acc.email);
                          setPassword(acc.pass);
                          setError("");
                        }}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition"
                      >
                        Isi {acc.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-center">
                    <RoleSwitcher />
                  </div>
                </div>
              )}
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label
                  htmlFor="reg-nama"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Nama Lengkap & Gelar
                </label>
                <input
                  id="reg-nama"
                  name="nama"
                  type="text"
                  required
                  autoComplete="name"
                  value={regNama}
                  onChange={(e) => setRegNama(e.target.value)}
                  placeholder="Contoh: Budi Santoso, S.Pd."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Email Sekolah
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="username"
                    spellCheck={false}
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="budi@sekolah.sch.id"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-nip"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    NIP (Opsional)
                  </label>
                  <input
                    id="reg-nip"
                    name="nip"
                    type="text"
                    inputMode="numeric"
                    value={regNip}
                    onChange={(e) => setRegNip(e.target.value)}
                    placeholder="1994..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="reg-mapel"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Mata Pelajaran
                  </label>
                  <input
                    id="reg-mapel"
                    name="mapel"
                    type="text"
                    required
                    value={regMapel}
                    onChange={(e) => setRegMapel(e.target.value)}
                    placeholder="Contoh: Biologi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="reg-wa"
                    className="block text-xs font-bold text-slate-700 mb-1"
                  >
                    Nomor WhatsApp (Bot WA)
                  </label>
                  <input
                    id="reg-wa"
                    name="nomorWA"
                    type="tel"
                    autoComplete="tel"
                    value={regWA}
                    onChange={(e) => setRegWA(e.target.value)}
                    placeholder="62812..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="reg-password"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Password Baru
                </label>
                <p id="reg-password-hint" className="text-xs text-slate-600 mb-1">
                  Minimal 6 karakter
                </p>
                <input
                  id="reg-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  aria-describedby="reg-password-hint"
                  enterKeyHint="done"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-sm transition"
              >
                {loading ? "Mengirim..." : "Ajukan Pendaftaran Guru"}
              </button>
              <p className="text-xs text-slate-600 text-center">
                Pendaftaran mandiri akan diverifikasi oleh Admin IT sebelum aktif.
              </p>
            </form>
          )}
        </div>

        <nav
          aria-label="Navigasi portal masuk"
          className="mt-5 flex items-center justify-center text-xs text-slate-600 px-2"
        >
          <Link href="/" className="hover:text-blue-700 font-semibold">
            ← Kembali ke Beranda
          </Link>
        </nav>
      </main>
    </div>
  );
}
