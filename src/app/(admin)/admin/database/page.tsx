"use client";

import React, { useEffect, useState } from "react";
import {
  Database,
  FileDown,
  RefreshCw,
  ShieldAlert,
  Unlock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Bug,
  X,
} from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface DbOverview {
  health: {
    connected: boolean;
    provider: string;
    fileSizeKB: number;
    lastModified: string;
    nodeVersion: string;
  };
  counts: {
    users: number;
    instrumen: number;
    penugasan: number;
    hasil: number;
    perangkat: number;
    logAktivitas: number;
    logIntegrasi: number;
  };
  endorsedReports: Array<{
    id: string;
    penugasanId: string;
    nomorRegistrasi?: string | null;
    disahkanOleh?: string | null;
    disahkanPada?: string | null;
    penugasan: {
      guru: { nama: string; nip?: string | null };
      instrumen: { judul: string };
    };
  }>;
}

interface IntegrationLog {
  id: string;
  layanan: string;
  event: string;
  status: string;
  percobaan: number;
  ringkasanPayload: string;
  pesan: string;
  createdAt: string;
}

export default function AdminDatabasePage() {
  const [db, setDb] = useState<DbOverview | null>(null);
  const [logs, setLogs] = useState<IntegrationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [unlockTarget, setUnlockTarget] = useState<DbOverview["endorsedReports"][number] | null>(null);
  const [unlockReason, setUnlockReason] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [notif, setNotif] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadAll = async () => {
    try {
      const [rDb, rInt] = await Promise.all([
        fetch("/api/admin/database"),
        fetch("/api/admin/integrasi"),
      ]);
      const dDb = await rDb.json();
      const dInt = await rInt.json();
      if (rDb.ok) setDb(dDb);
      if (rInt.ok) setLogs(dInt.logs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleIntegrationAction = async (action: "retry" | "simulasi_gagal", id?: string) => {
    setBusyId(id || action);
    setNotif(null);
    try {
      const res = await fetch("/api/admin/integrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { action, id } : { action }),
      });
      const json = await res.json();
      setNotif({
        type: res.ok && json.success !== false ? "ok" : "err",
        text: json.message || json.error || "Operasi integrasi selesai.",
      });
      await loadAll();
    } finally {
      setBusyId(null);
    }
  };

  const handleUnlockReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockTarget) return;
    setBusyId(unlockTarget.id);
    setNotif(null);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "buka_kunci_laporan",
          hasilId: unlockTarget.id,
          alasan: unlockReason.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal membuka kunci laporan.");
      setUnlockTarget(null);
      setUnlockReason("");
      setNotif({ type: "ok", text: json.message });
      await loadAll();
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal membuka kunci." });
    } finally {
      setBusyId(null);
    }
  };

  const handleResetDemo = async () => {
    setConfirmReset(false);
    setBusyId("reset_demo");
    setNotif(null);
    try {
      const res = await fetch("/api/admin/database", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset_demo" }),
      });
      const json = await res.json();
      setNotif({
        type: res.ok ? "ok" : "err",
        text: json.message || json.error || "Reset demo selesai.",
      });
      await loadAll();
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-slate-200" role="status">
        <Loader2 className="w-6 h-6 motion-safe:animate-spin text-blue-700 mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold text-slate-600 mt-2">Memuat konsol database &amp; integrasi...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {notif && (
        <div
          role={notif.type === "err" ? "alert" : "status"}
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            notif.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {notif.type === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{notif.text}</span>
        </div>
      )}

      {/* 1. Kesehatan Basis Data & Cadangan */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase text-blue-700 mb-1">
              <Database className="w-4 h-4" aria-hidden="true" />
              Pemeliharaan Basis Data &amp; Cadangan Sistem
            </div>
            <h2 className="font-display font-bold text-lg text-slate-900">
              {db?.health.provider} • Ukuran Berkas: {db?.health.fileSizeKB || 0} KB
            </h2>
            <p className="text-xs text-slate-600">
              Status koneksi:{" "}
              <strong className={db?.health.connected ? "text-emerald-700" : "text-rose-700"}>
                {db?.health.connected ? "Terhubung Optimal" : "Bermasalah"}
              </strong>{" "}
              • Node {db?.health.nodeVersion}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href="/api/admin/database?export=csv"
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Backup CSV Rekap
            </a>
            <a
              href="/api/admin/database?export=json"
              className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <FileDown className="w-4 h-4" aria-hidden="true" />
              Backup JSON Sistem
            </a>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reset Data Demo
            </button>
          </div>
        </div>

        {db && (
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
            {[
              { l: "Users", v: db.counts.users },
              { l: "Instrumen", v: db.counts.instrumen },
              { l: "Penugasan", v: db.counts.penugasan },
              { l: "Hasil", v: db.counts.hasil },
              { l: "Perangkat", v: db.counts.perangkat },
              { l: "Audit Logs", v: db.counts.logAktivitas },
              { l: "Integrasi", v: db.counts.logIntegrasi },
            ].map((c) => (
              <div key={c.l} className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="font-display font-extrabold text-lg text-slate-900">{c.v}</div>
                <div className="text-slate-600 font-semibold">{c.l}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 2. Monitoring & Retry Integrasi */}
      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-base text-slate-900">
              Log Pengiriman AI &amp; Bot WhatsApp Shiroko (Retry Gateway)
            </h2>
            <p className="text-xs text-slate-600">
              Pantau kegagalan webhook WhatsApp atau analisis AI dan jalankan pengiriman ulang (Retry).
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={busyId !== null}
              onClick={() => handleIntegrationAction("simulasi_gagal")}
              className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold inline-flex items-center gap-1"
            >
              <Bug className="w-3.5 h-3.5" aria-hidden="true" />
              Simulasi Log Gagal
            </button>
            <button
              type="button"
              onClick={loadAll}
              aria-label="Segarkan log integrasi"
              className="p-2 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <caption className="visually-hidden">Log Pengiriman Integrasi AI dan Bot WhatsApp</caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 uppercase text-slate-600">
                <th scope="col" className="p-3.5 font-bold">Waktu</th>
                <th scope="col" className="p-3.5 font-bold">Layanan &amp; Event</th>
                <th scope="col" className="p-3.5 font-bold">Ringkasan</th>
                <th scope="col" className="p-3.5 font-bold">Status</th>
                <th scope="col" className="p-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="p-3.5 font-mono text-slate-600 whitespace-nowrap">
                    {new Date(row.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="p-3.5">
                    <div className="font-bold text-slate-900">{row.layanan}</div>
                    <div className="text-slate-600 font-mono">{row.event}</div>
                  </td>
                  <td className="p-3.5">
                    <div className="font-semibold text-slate-800">{row.ringkasanPayload}</div>
                    <div className="text-slate-600">{row.pesan}</div>
                  </td>
                  <td className="p-3.5 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full font-bold ${
                      row.status === "berhasil" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
                    }`}>
                      {row.status} • {row.percobaan}x
                    </span>
                  </td>
                  <td className="p-3.5 text-right whitespace-nowrap">
                    {row.layanan === "Bot WA Shiroko" && (
                      <button
                        type="button"
                        disabled={busyId === row.id}
                        onClick={() => handleIntegrationAction("retry", row.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold inline-flex items-center gap-1 disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3 h-3 ${busyId === row.id ? "motion-safe:animate-spin" : ""}`} aria-hidden="true" />
                        Retry
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 3. Buka Kunci Administratif Darurat */}
      <section className="rounded-2xl bg-white border border-rose-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-rose-50/60 border-b border-rose-200 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display font-bold text-base text-rose-950">
              Buka Kunci Administratif Darurat (Pemeliharaan Pengesahan)
            </h2>
            <p className="text-xs text-rose-900 mt-0.5">
              Pembatasan Wewenang: Admin IT hanya berwenang membuka status pengesahan yang terkunci apabila Kepala Sekolah mengajukan koreksi administratif. Admin IT <strong>tidak dapat melihat maupun mengubah skor/narasi evaluasi guru</strong>.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <caption className="visually-hidden">Daftar Laporan Disahkan untuk Pembukaan Kunci Darurat</caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 uppercase text-slate-600">
                <th scope="col" className="p-3.5 font-bold">No. Registrasi</th>
                <th scope="col" className="p-3.5 font-bold">Guru</th>
                <th scope="col" className="p-3.5 font-bold">Instrumen</th>
                <th scope="col" className="p-3.5 font-bold">Disahkan Oleh</th>
                <th scope="col" className="p-3.5 font-bold text-right">Aksi Darurat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(db?.endorsedReports || []).length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-600">
                    Tidak ada laporan berstatus disahkan/terkunci saat ini.
                  </td>
                </tr>
              ) : (
                (db?.endorsedReports || []).map((rep) => (
                  <tr key={rep.id}>
                    <td className="p-3.5 font-mono font-bold text-slate-800">{rep.nomorRegistrasi || rep.id}</td>
                    <td className="p-3.5 font-bold text-slate-900">{rep.penugasan.guru.nama}</td>
                    <td className="p-3.5 text-slate-700">{rep.penugasan.instrumen.judul}</td>
                    <td className="p-3.5 text-slate-600">
                      {rep.disahkanOleh || "Kepala Sekolah"}
                      {rep.disahkanPada ? ` (${new Date(rep.disahkanPada).toLocaleDateString("id-ID")})` : ""}
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setUnlockTarget(rep);
                          setUnlockReason("");
                        }}
                        className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold inline-flex items-center gap-1"
                      >
                        <Unlock className="w-3.5 h-3.5" aria-hidden="true" />
                        Buka Kunci Darurat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ModalDialog
        open={Boolean(unlockTarget)}
        onClose={() => setUnlockTarget(null)}
        titleId="modal-unlock-title"
        className="max-w-md p-6 space-y-4"
      >
        {unlockTarget && (
          <form onSubmit={handleUnlockReport} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 id="modal-unlock-title" className="font-display font-bold text-base text-rose-900 flex items-center gap-2">
                <Unlock className="w-5 h-5 text-rose-700" aria-hidden="true" />
                Konfirmasi Buka Kunci Laporan Resmi
              </h2>
              <button
                type="button"
                onClick={() => setUnlockTarget(null)}
                aria-label="Tutup modal buka kunci"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Anda akan membuka kunci pengesahan untuk <strong>{unlockTarget.penugasan.guru.nama}</strong> ({unlockTarget.nomorRegistrasi || unlockTarget.id}). Status akan kembali menjadi <strong>Menunggu Pengesahan</strong> agar Kepala Sekolah dapat meninjau ulang.
            </p>
            <div>
              <label htmlFor="unlock-alasan" className="block text-xs font-bold text-slate-800 mb-1">
                Alasan Administratif (Wajib minimal 10 karakter — tercatat di Audit Trail)
              </label>
              <textarea
                id="unlock-alasan"
                required
                minLength={10}
                rows={3}
                value={unlockReason}
                onChange={(e) => setUnlockReason(e.target.value)}
                placeholder="Contoh: Permintaan resmi Kepala Sekolah No. 04/KS/2026 untuk perbaikan lampiran observasi..."
                className="w-full p-3 rounded-xl border border-slate-400 text-xs sm:text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setUnlockTarget(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700">
                Batal
              </button>
              <button type="submit" disabled={busyId !== null} className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold">
                Buka Kunci Sekarang
              </button>
            </div>
          </form>
        )}
      </ModalDialog>

      <ConfirmDialog
        open={confirmReset}
        onCancel={() => setConfirmReset(false)}
        onConfirm={handleResetDemo}
        title="Muat Ulang Data Contoh Demo 3-Role?"
        message="Fitur ini hanya aktif pada mode pengembangan/demo dan akan me-reset ulang data contoh GO SUPERVISI 3 peran."
        confirmLabel="Ya, Muat Ulang Demo"
        destructive
      />
    </div>
  );
}
