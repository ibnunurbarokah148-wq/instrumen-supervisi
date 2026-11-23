"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Users,
  Award,
  CheckCircle2,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardCheck,
  ArrowRight,
  Loader2,
  Activity,
} from "lucide-react";
import { SenseiMascot } from "@/components/SenseiMascot";
import { getStatusBadgeInfo } from "@/components/WorkflowStepper";

const AdminDashboardCharts = dynamic(
  () =>
    import("@/components/charts/AdminDashboardCharts").then(
      (m) => m.AdminDashboardCharts
    ),
  { ssr: false }
);

interface KepsekDashboardData {
  stats: {
    totalGuru: number;
    totalSupervisi: number;
    rataRataSkor: number;
    totalDisahkan: number;
    totalTindakLanjut: number;
    perangkatMenunggu: number;
  };
  pipeline: {
    belum: number;
    menungguVerifikasi: number;
    perluRevisi: number;
    dalamPenilaian: number;
    menungguPengesahan: number;
    disahkan: number;
    tindakLanjut: number;
  };
  radarAspek: { aspek: string; rataRata: number; target: number }[];
  trenMingguan: { minggu: string; jumlahSupervisi: number; rataSkor: number }[];
  penugasanTerbaru: Array<{
    id: string;
    status: string;
    topikPembelajaran?: string | null;
    kelasFase?: string | null;
    tanggalObservasi?: string | null;
    guru: { id: string; nama: string; mapel: string; nip: string };
    instrumen: { id: string; judul: string; versi: number };
    hasil?: {
      id: string;
      skorTotal: number;
      predikat: string;
      disahkan: boolean;
    } | null;
  }>;
  recentLogs: Array<{
    id: string;
    aksi: string;
    namaUser: string | null;
    role: string | null;
    detail: string;
    waktu: string;
  }>;
}

export default function KepsekDashboardPage() {
  const [data, setData] = useState<KepsekDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/kepsek/dashboard")
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Gagal memuat dashboard.");
        return d;
      })
      .then(setData)
      .catch((e) => setError(e instanceof Error ? e.message : "Gagal memuat data."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-10 text-center space-y-3 bg-white rounded-3xl border border-slate-200" role="status">
        <Loader2 className="w-8 h-8 motion-safe:animate-spin text-emerald-700 mx-auto" aria-hidden="true" />
        <p className="text-sm font-bold text-slate-700">Memuat ringkasan eksekutif Kepala Sekolah...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div role="alert" className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
        {error || "Data beranda tidak tersedia."}
      </div>
    );
  }

  const pipelineItems = [
    { label: "Belum / Draf", value: data.pipeline.belum, cls: "bg-slate-100 text-slate-800 border-slate-300" },
    { label: "Menunggu Verifikasi", value: data.pipeline.menungguVerifikasi, cls: "bg-amber-50 text-amber-900 border-amber-200" },
    { label: "Perlu Revisi", value: data.pipeline.perluRevisi, cls: "bg-rose-50 text-rose-900 border-rose-200" },
    { label: "Dalam Penilaian", value: data.pipeline.dalamPenilaian, cls: "bg-blue-50 text-blue-900 border-blue-200" },
    { label: "Menunggu Pengesahan", value: data.pipeline.menungguPengesahan, cls: "bg-teal-50 text-teal-900 border-teal-200" },
    { label: "Disahkan", value: data.pipeline.disahkan, cls: "bg-emerald-50 text-emerald-900 border-emerald-200" },
    { label: "Tindak Lanjut", value: data.pipeline.tindakLanjut, cls: "bg-indigo-50 text-indigo-900 border-indigo-200" },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-6 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <SenseiMascot size="md" mood="control" decorative className="shrink-0" />
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-100 text-xs font-bold">
                Workspace Supervisor Akademik • Permendikbudristek No. 16 Tahun 2022
              </span>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl mt-1.5">
                Beranda Eksekutif Supervisi Kepala Sekolah
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl">
                Pantau progres siklus supervisi guru, verifikasi 6 perangkat ajar, nilai observasi klinis berbantuan AI Co-Evaluator, pengesahan berita acara 2 pihak, hingga RTL pembinaan.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link
              href="/kepsek/verifikasi"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <BookOpenCheck className="w-4 h-4 text-amber-300" aria-hidden="true" />
              Verifikasi ({data.stats.perangkatMenunggu})
            </Link>
            <Link
              href="/kepsek/penilaian"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
              Mulai Penilaian
            </Link>
            <Link
              href="/kepsek/penugasan"
              className="px-3.5 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <CalendarCheck2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Jadwal &amp; Tugas
            </Link>
          </div>
        </div>
      </section>

      <section aria-label="Indikator kinerja utama supervisi" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-slate-600">Guru Aktif</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">{data.stats.totalGuru}</p>
            <p className="text-xs text-slate-600 mt-0.5">{data.stats.totalSupervisi} laporan dievaluasi</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Users className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-slate-600">Rata-Rata Skor Sekolah</p>
            <p className="font-display font-extrabold text-2xl text-emerald-700 mt-1">{data.stats.rataRataSkor}</p>
            <p className="text-xs text-slate-600 mt-0.5">Skala standar proses 0–100</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Award className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-slate-600">Berita Acara Disahkan</p>
            <p className="font-display font-extrabold text-2xl text-slate-900 mt-1">{data.stats.totalDisahkan}</p>
            <p className="text-xs text-slate-600 mt-0.5">{data.stats.totalTindakLanjut} berstatus RTL aktif</p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-slate-600">Antrean Verifikasi Perangkat</p>
            <p className="font-display font-extrabold text-2xl text-amber-700 mt-1">{data.stats.perangkatMenunggu}</p>
            <p className="text-xs text-slate-600 mt-0.5">
              <Link href="/kepsek/verifikasi" className="font-bold text-amber-800 hover:underline">
                Tinjau perangkat ajar →
              </Link>
            </p>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <BookOpenCheck className="w-5 h-5" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section aria-label="Sebaran tahapan supervisi" className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
        <h2 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
          Alur Siklus Supervisi Berjalan
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {pipelineItems.map((item) => (
            <div key={item.label} className={`rounded-xl border p-3 ${item.cls}`}>
              <div className="font-display font-extrabold text-xl">{item.value}</div>
              <div className="text-xs font-semibold leading-snug mt-0.5">{item.label}</div>
            </div>
          ))}
        </div>
      </section>

      <AdminDashboardCharts trenMingguan={data.trenMingguan} radarAspek={data.radarAspek} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900">
              Antrean Observasi &amp; Penilaian Terbaru
            </h2>
            <Link href="/kepsek/penilaian" className="text-xs font-bold text-emerald-700 hover:underline inline-flex items-center gap-1">
              Semua Antrean
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          {data.penugasanTerbaru.length === 0 ? (
            <p className="text-xs text-slate-600">Belum ada penugasan supervisi aktif.</p>
          ) : (
            <div className="space-y-2.5">
              {data.penugasanTerbaru.map((p) => {
                const badge = getStatusBadgeInfo(p.status, p.hasil?.disahkan);
                return (
                  <div
                    key={p.id}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {p.guru.nama} ({p.guru.mapel})
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {p.instrumen.judul}
                        {p.topikPembelajaran ? ` • ${p.topikPembelajaran}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <Link
                        href={`/kepsek/penilaian?penugasanId=${p.id}`}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
                      >
                        Buka
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Aktivitas Supervisi Terkini
            </h2>
            <Link href="/kepsek/pengesahan" className="text-xs font-bold text-emerald-700 hover:underline">
              Lihat Rapor &amp; RTL →
            </Link>
          </div>
          {data.recentLogs.length === 0 ? (
            <p className="text-xs text-slate-600">Belum ada catatan aktivitas terbaru.</p>
          ) : (
            <ul className="space-y-2">
              {data.recentLogs.map((log) => (
                <li key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{log.namaUser || "Sistem"}</span>
                    <span className="font-mono text-slate-600">
                      {new Date(log.waktu).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-slate-700">{log.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
