"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ServerCog,
  Database,
  Users,
  Cpu,
  MessageSquare,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ArrowRight,
  ShieldAlert,
  KeyRound,
} from "lucide-react";

interface AdminDashboardData {
  server: {
    nodeVersion: string;
    platform: string;
    uptimeSec: number;
    memoryRssMB: number;
    heapUsedMB: number;
    dbConnected: boolean;
    dbSizeKB: number;
    envMode: string;
  };
  users: {
    guru: number;
    kepala_sekolah: number;
    admin: number;
    total: number;
    aktif: number;
  };
  entitas: {
    instrumen: number;
    penugasan: number;
    hasil: number;
    perangkat: number;
    totalIntegrasi: number;
    integrasiGagal: number;
  };
  statusKoneksi: {
    openai: { configured: boolean; baseUrl: string; model: string; label: string };
    shiroko: { enabled: boolean; url: string; label: string };
  };
  recentLogs: Array<{
    id: string;
    aksi: string;
    namaUser: string | null;
    role: string | null;
    entitas?: string | null;
    detail: string;
    waktu: string;
  }>;
  recentIntegrations: Array<{
    id: string;
    layanan: string;
    event: string;
    status: string;
    percobaan: number;
    pesan: string;
    createdAt: string;
  }>;
}

function formatUptime(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  if (h > 0) return `${h}j ${m}m ${s}d`;
  if (m > 0) return `${m}m ${s}d`;
  return `${s} detik`;
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Gagal memuat status server.");
        return d;
      })
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat data."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center rounded-3xl bg-white border border-slate-200 space-y-3" role="status">
        <Loader2 className="w-8 h-8 motion-safe:animate-spin text-blue-700 mx-auto" aria-hidden="true" />
        <p className="text-sm font-bold text-slate-700">Memeriksa kesehatan server &amp; basis data...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
        {error || "Data konsol sistem tidak tersedia."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-100 text-xs font-bold">
              <ServerCog className="w-3.5 h-3.5" aria-hidden="true" />
              Infrastruktur, Akun &amp; Pemeliharaan GO SUPERVISI
            </span>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-1.5">
              Konsol Monitoring Server &amp; Tata Kelola Admin IT
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
              Kelola kesehatan server, basis data SQLite, akun 3 peran resmi, master template instrumen, serta konektivitas API AI Co-Evaluator &amp; Bot WhatsApp.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/admin/users"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Users className="w-4 h-4 text-sky-300" aria-hidden="true" />
              Akun Pengguna ({data.users.total})
            </Link>
            <Link
              href="/admin/database"
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              Database &amp; Integrasi
            </Link>
          </div>
        </div>
      </section>

      {data.entitas.integrasiGagal > 0 && (
        <div role="alert" className="p-4 rounded-2xl bg-amber-50 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="font-bold text-sm">
                Terdeteksi {data.entitas.integrasiGagal} Log Integrasi Gagal
              </p>
              <p>
                Beberapa pengiriman webhook Bot WA atau pemanggilan AI perlu diperiksa dan dicoba ulang (Retry).
              </p>
            </div>
          </div>
          <Link
            href="/admin/database"
            className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white font-bold shrink-0"
          >
            Tinjau &amp; Retry Sekarang
          </Link>
        </div>
      )}

      {/* Runtime & DB Cards */}
      <section aria-label="Status runtime server dan database" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-600">
            <span>Basis Data SQLite</span>
            <Database className="w-4 h-4 text-blue-700" aria-hidden="true" />
          </div>
          <div className="flex items-center gap-2 pt-1">
            {data.server.dbConnected ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Terhubung
              </span>
            ) : (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-bold">Terputus</span>
            )}
            <span className="font-display font-extrabold text-lg text-slate-900">{data.server.dbSizeKB} KB</span>
          </div>
          <p className="text-xs text-slate-600">
            {data.entitas.instrumen} instrumen • {data.entitas.penugasan} penugasan • {data.entitas.hasil} hasil
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-600">
            <span>Node.js &amp; Uptime</span>
            <Cpu className="w-4 h-4 text-indigo-700" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-xl text-slate-900 pt-1">
            {formatUptime(data.server.uptimeSec)}
          </div>
          <p className="text-xs text-slate-600">
            {data.server.nodeVersion} ({data.server.platform}) • {data.server.envMode}
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-600">
            <span>Memori Proses</span>
            <ServerCog className="w-4 h-4 text-teal-700" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-xl text-slate-900 pt-1">
            {data.server.memoryRssMB} MB <span className="text-xs font-bold text-slate-600">RSS</span>
          </div>
          <p className="text-xs text-slate-600">Heap terpakai: {data.server.heapUsedMB} MB</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-600">
            <span>Akun 3 Peran Aktif</span>
            <Users className="w-4 h-4 text-blue-700" aria-hidden="true" />
          </div>
          <div className="font-display font-extrabold text-xl text-slate-900 pt-1">
            {data.users.aktif}/{data.users.total} Aktif
          </div>
          <p className="text-xs text-slate-600">
            Guru: {data.users.guru} • Kepsek: {data.users.kepala_sekolah} • Admin IT: {data.users.admin}
          </p>
        </div>
      </section>

      {/* Status Integrasi & Pintasan */}
      <section aria-label="Status koneksi integrasi API" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700">
              <KeyRound className="w-4 h-4" aria-hidden="true" />
              OpenAI / AI Co-Evaluator
            </div>
            <p className="font-bold text-sm text-slate-900">{data.statusKoneksi.openai.label}</p>
            <p className="text-xs text-slate-600 font-mono">
              Model: {data.statusKoneksi.openai.model} • Endpoint: {data.statusKoneksi.openai.baseUrl}
            </p>
          </div>
          <Link href="/admin/pengaturan-api" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 shrink-0">
            Konfigurasi
          </Link>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              Bot WhatsApp Shiroko Gateway
            </div>
            <p className="font-bold text-sm text-slate-900">{data.statusKoneksi.shiroko.label}</p>
            <p className="text-xs text-slate-600 font-mono truncate max-w-xs">
              Webhook: {data.statusKoneksi.shiroko.url}
            </p>
          </div>
          <Link href="/admin/database" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 shrink-0">
            Monitoring
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">Log Integrasi Terbaru</h2>
            <Link href="/admin/database" className="text-xs font-bold text-blue-700 hover:underline inline-flex items-center gap-1">
              Kelola &amp; Retry
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-2">
            {data.recentIntegrations.map((row) => (
              <div key={row.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs flex items-start justify-between gap-2">
                <div>
                  <div className="font-bold text-slate-900">{row.layanan} • {row.event}</div>
                  <p className="text-slate-600 mt-0.5">{row.pesan}</p>
                </div>
                <span className={`px-2 py-0.5 rounded-full font-bold shrink-0 ${
                  row.status === "berhasil" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                }`}>
                  {row.status} ({row.percobaan}x)
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-blue-700" aria-hidden="true" />
              Log Audit Aktivitas Terkini
            </h2>
            <Link href="/admin/log" className="text-xs font-bold text-blue-700 hover:underline inline-flex items-center gap-1">
              Audit Lengkap
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-2">
            {data.recentLogs.map((l) => (
              <div key={l.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-blue-700">{l.aksi}</span>
                  <span className="text-slate-600">{new Date(l.waktu).toLocaleString("id-ID")}</span>
                </div>
                <p className="text-slate-700">{l.detail}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
