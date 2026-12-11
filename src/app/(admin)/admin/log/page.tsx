"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldAlert,
  Cpu,
  CheckCircle2,
  DollarSign,
  AlertTriangle,
  Search,
  RefreshCw,
  FileDown,
} from "lucide-react";

interface LogRow {
  id: string;
  namaUser: string | null;
  role: string | null;
  aksi: string;
  entitas?: string | null;
  entitasId?: string | null;
  nilaiLama?: string | null;
  nilaiBaru?: string | null;
  detail: string;
  waktu: string;
}

export default function AdminLogKeamananPage() {
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [usage, setUsage] = useState<{
    totalTokenAI: number;
    totalEvaluasiAI: number;
    totalKarakterTTS: number;
    totalPodcast: number;
    totalDurasiDetik: number;
    failedLogsCount: number;
    estimasiBiayaUSD: number;
    pricingInfo?: {
      mode: "unorouter" | "standard";
      providerLabel: string;
      modelName: string;
      isFree: boolean;
      modelRatio?: number;
      completionRatio?: number;
      ratePer1MInputUSD?: number;
      ratePer1MOutputUSD?: number;
      aiCostUSD: number;
      ttsCostUSD: number;
    };
  }>({
    totalTokenAI: 0,
    totalEvaluasiAI: 0,
    totalKarakterTTS: 0,
    totalPodcast: 0,
    totalDurasiDetik: 0,
    failedLogsCount: 0,
    estimasiBiayaUSD: 0,
  });
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/logs");
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
        if (data.usage) setUsage(data.usage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filtered = logs.filter((l) => {
    const matchQ =
      l.aksi.toLowerCase().includes(query.toLowerCase()) ||
      l.detail.toLowerCase().includes(query.toLowerCase()) ||
      (l.namaUser || "").toLowerCase().includes(query.toLowerCase());
    const matchRole = roleFilter === "ALL" || l.role === roleFilter;
    return matchQ && matchRole;
  });

  return (
    <div className="space-y-6">
      {/* Penghitung Pemakaian Token AI */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Total Token AI Evaluator
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">
              {usage.totalTokenAI.toLocaleString("id-ID")}
            </p>
            <span className="text-xs text-sora-700 font-semibold">
              {usage.totalEvaluasiAI} evaluasi selesai
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sora-100 text-sora-700 flex items-center justify-center">
            <Cpu className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Laporan Supervisi Terbit
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">
              {usage.totalEvaluasiAI}
            </p>
            <span className="text-xs text-emerald-700 font-semibold">
              AI Co-Evaluator &amp; Manual Kepsek
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card flex items-center justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Estimasi Biaya API
              </p>
              {usage.pricingInfo?.mode &&
                usage.pricingInfo.mode !== "standard" && (
                  <span className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                    {usage.pricingInfo.providerLabel}
                  </span>
                )}
            </div>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">
              ${usage.estimasiBiayaUSD}
            </p>
            {usage.pricingInfo?.mode &&
            usage.pricingInfo.mode !== "standard" ? (
              <span className="text-xs text-emerald-700 font-semibold block leading-tight mt-0.5">
                {usage.pricingInfo.isFree
                  ? `${usage.pricingInfo.modelName} (Gratis / $0 AI)`
                  : `${usage.pricingInfo.modelName} (AI: $${usage.pricingInfo.aiCostUSD} • In: $${usage.pricingInfo.ratePer1MInputUSD || 0}/1M)`}
              </span>
            ) : (
              <span className="text-xs text-emerald-700 font-semibold block">
                Mode Standar (AI Co-Evaluator)
              </span>
            )}
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-card flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Insiden / Retry Gagal
            </p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">
              {usage.failedLogsCount}
            </p>
            <span className="text-xs text-slate-600 font-semibold">
              Log panggilan AI / Login / Verifikasi
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Tabel Log Aktivitas */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-card overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-sora-700" aria-hidden="true" />
            <h2 className="font-display font-bold text-base text-slate-900">
              Log Aktivitas &amp; Audit Keamanan ({filtered.length})
            </h2>
          </div>

          <search className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <label htmlFor="log-search-input" className="visually-hidden">
                Cari log berdasarkan aksi, pengguna, atau detail
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="log-search-input"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari aksi, user, atau detail..."
                className="pl-8 pr-3 py-2 rounded-xl border border-slate-400 text-xs"
              />
            </div>

            <div>
              <label htmlFor="log-role-filter" className="visually-hidden">
                Filter berdasarkan peran pengguna
              </label>
              <select
                id="log-role-filter"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-400 text-xs bg-white font-semibold"
              >
                <option value="ALL">Semua Role</option>
                <option value="kepala_sekolah">Kepala Sekolah</option>
                <option value="admin">Admin IT</option>
                <option value="guru">Guru</option>
                <option value="system">System / Bot</option>
              </select>
            </div>

            <a
              href="/api/admin/logs?format=csv"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-400 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800"
            >
              <FileDown className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
              Unduh CSV Audit
            </a>

            <button
              type="button"
              onClick={fetchLogs}
              aria-label="Segarkan log aktivitas"
              className="p-2 rounded-xl border border-slate-400 text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw
                aria-hidden="true"
                className={`w-4 h-4 ${loading ? "motion-safe:animate-spin" : ""}`}
              />
            </button>
          </search>
        </div>

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="tabel-log-caption"
          className="table-region overflow-x-auto"
        >
          <table className="w-full text-left border-collapse">
            <caption id="tabel-log-caption" className="visually-hidden">
              Log Aktivitas dan Audit Keamanan Sistem GO SUPERVISI
            </caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                <th scope="col" className="p-4">Waktu</th>
                <th scope="col" className="p-4">Pengguna</th>
                <th scope="col" className="p-4">Role</th>
                <th scope="col" className="p-4">Aksi &amp; Entitas</th>
                <th scope="col" className="p-4">Perubahan (Lama → Baru)</th>
                <th scope="col" className="p-4">Detail Aktivitas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/80">
                  <td className="p-4 text-slate-600 font-mono whitespace-nowrap">
                    {new Date(l.waktu).toLocaleString("id-ID")}
                  </td>
                  <td className="p-4 font-bold text-slate-800">
                    {l.namaUser || "Sistem"}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-extrabold uppercase ${
                        l.role === "admin"
                          ? "bg-slate-900 text-white"
                          : l.role === "guru"
                          ? "bg-sora-100 text-sora-800"
                          : "bg-sakura-100 text-sakura-700"
                      }`}
                    >
                      {l.role === "admin" ? "admin_it" : l.role || "system"}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="font-mono font-bold text-sora-700">{l.aksi}</div>
                    {l.entitas && (
                      <div className="text-xs text-slate-600 font-mono">
                        {l.entitas}{l.entitasId ? ` #${l.entitasId.slice(0, 8)}` : ""}
                      </div>
                    )}
                  </td>
                  <td className="p-4 text-slate-700">
                    {l.nilaiLama || l.nilaiBaru ? (
                      <div className="space-y-0.5">
                        {l.nilaiLama && (
                          <div className="text-rose-700 line-through">{l.nilaiLama}</div>
                        )}
                        {l.nilaiBaru && (
                          <div className="text-emerald-800 font-semibold">{l.nilaiBaru}</div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="p-4 text-slate-700">{l.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
