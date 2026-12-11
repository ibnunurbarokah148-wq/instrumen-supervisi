"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  Award,
  FileDown,
  Archive,
  Lock,
  Clock,
  Target,
  Printer,
  X,
  CheckCircle2,
  Loader2,
  QrCode,
  PenLine,
} from "lucide-react";
import { getStatusBadgeInfo } from "@/components/WorkflowStepper";
import { ModalDialog } from "@/components/ModalDialog";

const AdminHasilCharts = dynamic(
  () =>
    import("@/components/charts/AdminHasilCharts").then(
      (m) => m.AdminHasilCharts
    ),
  { ssr: false }
);

interface SkorAspek {
  aspek: string;
  skor: number;
  alasan: string;
}

interface HasilRow {
  id: string;
  penugasanId: string;
  skorTotal: number;
  predikat: string;
  kesimpulan: string;
  skorPerAspekJSON: string;
  kekuatanJSON: string;
  sarannyaJSON: string;
  catatanAdmin?: string | null;
  disahkan: boolean;
  disahkanOleh?: string | null;
  disahkanNip?: string | null;
  disahkanPada?: string | null;
  nomorRegistrasi?: string | null;
  rtlRekomendasi?: string | null;
  rtlTarget?: string | null;
  rtlTenggat?: string | null;
  rtlProgres?: string | null;
  rtlDitetapkanOleh?: string | null;
  rtlDitetapkanNip?: string | null;
  refleksiPositif?: string | null;
  refleksiKendala?: string | null;
  refleksiAksi?: string | null;
  status: string;
  createdAt: string;
  penugasan: {
    id: string;
    status: string;
    guru: {
      id: string;
      nama: string;
      nip: string;
      mapel: string;
      unitKerja?: string | null;
    };
    instrumen: {
      id: string;
      judul: string;
      versi: number;
    };
  };
}

interface ChartsPayload {
  barPerbandinganGuru: { nama: string; skorTerakhir: number; rataSkor: number }[];
  distribusiSkor: { rentang: string; jumlah: number }[];
  trenWaktu: { tanggal: string; skor: number }[];
}

export default function KepsekPengesahanPage() {
  const [hasilList, setHasilList] = useState<HasilRow[]>([]);
  const [charts, setCharts] = useState<ChartsPayload>({
    barPerbandinganGuru: [],
    distribusiSkor: [],
    trenWaktu: [],
  });
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState("");
  const [previewRow, setPreviewRow] = useState<HasilRow | null>(null);
  const [rtlRow, setRtlRow] = useState<HasilRow | null>(null);

  const [rtlRekomendasi, setRtlRekomendasi] = useState("");
  const [rtlTarget, setRtlTarget] = useState("");
  const [rtlTenggat, setRtlTenggat] = useState("");
  const [rtlProgres, setRtlProgres] = useState("Belum Dimulai");
  const [savingRtl, setSavingRtl] = useState(false);
  const [notif, setNotif] = useState("");

  const loadData = async () => {
    try {
      const res = await fetch("/api/kepsek/hasil");
      const d = await res.json();
      const rows: HasilRow[] = d.hasil || [];
      setHasilList(rows);
      if (d.charts) setCharts(d.charts);
      if (rows.length > 0 && !selectedId) {
        setSelectedId(rows[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openRtlModal = (row: HasilRow) => {
    setRtlRow(row);
    setRtlRekomendasi(row.rtlRekomendasi || "");
    setRtlTarget(row.rtlTarget || "");
    setRtlTenggat(row.rtlTenggat || "");
    setRtlProgres(row.rtlProgres || "Belum Dimulai");
  };

  const handleSaveRtl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rtlRow) return;
    setSavingRtl(true);
    setNotif("");
    try {
      const res = await fetch("/api/kepsek/hasil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simpan_rtl_kepsek",
          hasilId: rtlRow.id,
          rtlRekomendasi,
          rtlTarget,
          rtlTenggat,
          rtlProgres,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setRtlRow(null);
        setNotif(json.message || "RTL Kepala Sekolah berhasil disimpan.");
        await loadData();
      }
    } finally {
      setSavingRtl(false);
    }
  };

  const selectedHasil = hasilList.find((h) => h.id === selectedId) || hasilList[0] || null;

  const parseAspek = (jsonStr: string): SkorAspek[] => {
    try {
      const p = JSON.parse(jsonStr || "[]");
      return Array.isArray(p) ? p : [];
    } catch {
      return [];
    }
  };

  const aspectAvgMap = new Map<string, { sum: number; count: number }>();
  for (const h of hasilList) {
    for (const a of parseAspek(h.skorPerAspekJSON)) {
      const cur = aspectAvgMap.get(a.aspek) || { sum: 0, count: 0 };
      cur.sum += Number(a.skor) || 0;
      cur.count += 1;
      aspectAvgMap.set(a.aspek, cur);
    }
  }

  const radarComparisonData = selectedHasil
    ? parseAspek(selectedHasil.skorPerAspekJSON).map((a) => {
        const avg = aspectAvgMap.get(a.aspek);
        return {
          aspek: a.aspek,
          skorGuru: Math.round(a.skor),
          rataSekolah: avg && avg.count > 0 ? Math.round(avg.sum / avg.count) : 80,
        };
      })
    : [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
            <Award className="w-4 h-4" aria-hidden="true" />
            Pengesahan, Rencana Tindak Lanjut &amp; Arsip Sekolah
          </div>
          <h2 className="font-display font-extrabold text-xl text-slate-900">
            Rapor Supervisi, RTL Kepala Sekolah &amp; Ekspor Massal
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tinjau analitik capaian guru, pratinjau Berita Acara 2 Tanda Tangan (Guru &amp; Kepala Sekolah), tetapkan RTL pembinaan, atau unduh arsip CSV/ZIP.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="/api/kepsek/export-massal?format=csv"
            className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5"
          >
            <FileDown className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Ekspor Rekap CSV
          </a>
          <a
            href="/api/kepsek/export-massal?format=zip"
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Archive className="w-4 h-4 text-sky-400" aria-hidden="true" />
            Unduh Semua PDF (ZIP)
          </a>
        </div>
      </div>

      {notif && (
        <div role="status" className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{notif}</span>
        </div>
      )}

      {hasilList.length > 0 && selectedHasil && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
            <label htmlFor="select-guru-radar" className="text-xs font-bold text-slate-800">
              Bandingkan Radar Capaian Aspek Untuk:
            </label>
            <select
              id="select-guru-radar"
              value={selectedHasil.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-900"
            >
              {hasilList.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.penugasan.guru.nama} — {h.penugasan.instrumen.judul} ({Math.round(h.skorTotal)})
                </option>
              ))}
            </select>
          </div>
          <AdminHasilCharts
            selectedGuruNama={selectedHasil.penugasan.guru.nama}
            radarComparisonData={radarComparisonData}
            barPerbandinganGuru={charts.barPerbandinganGuru}
            distribusiSkor={charts.distribusiSkor}
            trenWaktu={charts.trenWaktu}
          />
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-600" role="status">
            <Loader2 className="w-6 h-6 motion-safe:animate-spin text-emerald-700 mx-auto mb-2" aria-hidden="true" />
            Memuat arsip rapor supervisi...
          </div>
        ) : hasilList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Belum ada hasil penilaian supervisi akademik.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <caption className="visually-hidden">
              Daftar Rapor Hasil Supervisi Akademik dan Rencana Tindak Lanjut
            </caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <th scope="col" className="p-3.5 font-bold">Guru &amp; Instrumen</th>
                <th scope="col" className="p-3.5 font-bold">Skor</th>
                <th scope="col" className="p-3.5 font-bold">Pengesahan</th>
                <th scope="col" className="p-3.5 font-bold">RTL &amp; Refleksi Guru</th>
                <th scope="col" className="p-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hasilList.map((h) => {
                const badge = getStatusBadgeInfo(h.penugasan.status, h.disahkan);
                return (
                  <tr key={h.id} className="hover:bg-slate-50/80">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{h.penugasan.guru.nama}</div>
                      <div className="text-xs text-slate-600">{h.penugasan.instrumen.judul}</div>
                      {h.nomorRegistrasi && (
                        <div className="text-xs font-mono text-slate-500 mt-0.5">{h.nomorRegistrasi}</div>
                      )}
                    </td>
                    <td className="p-3.5 whitespace-nowrap">
                      <span className="font-display font-extrabold text-base text-blue-700">
                        {Math.round(h.skorTotal)}
                      </span>
                      <span className="block text-xs font-semibold text-slate-600">{h.predikat}</span>
                    </td>
                    <td className="p-3.5">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}>
                        {h.disahkan ? <Lock className="w-3 h-3" aria-hidden="true" /> : <Clock className="w-3 h-3" aria-hidden="true" />}
                        {h.disahkan ? "Disahkan (Immutable)" : "Menunggu Pengesahan"}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs">
                      <div>
                        <strong>RTL:</strong> {h.rtlRekomendasi ? h.rtlProgres || "Aktif" : "Belum ditetapkan"}
                      </div>
                      <div className="text-slate-600">
                        <strong>Refleksi Guru:</strong>{" "}
                        {h.refleksiPositif ? (
                          <span className="text-emerald-700 font-semibold">Sudah diisi ✅</span>
                        ) : (
                          "Belum diisi"
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewRow(h)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" aria-hidden="true" />
                          A4
                        </button>
                        <button
                          type="button"
                          onClick={() => openRtlModal(h)}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-bold inline-flex items-center gap-1"
                        >
                          <Target className="w-3 h-3" aria-hidden="true" />
                          RTL
                        </button>
                        <a
                          href={`/api/export/${h.id}?format=pdf`}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800"
                        >
                          PDF
                        </a>
                        <a
                          href={`/api/export/${h.id}?format=docx`}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800"
                        >
                          Word
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Pratinjau A4 2 Tanda Tangan + Refleksi Guru */}
      <ModalDialog
        open={Boolean(previewRow)}
        onClose={() => setPreviewRow(null)}
        titleId="kepsek-a4-preview-title"
        className="max-w-3xl p-0 overflow-hidden"
      >
        {previewRow && (
          <>
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white">
              <h2 id="kepsek-a4-preview-title" className="font-bold text-xs sm:text-sm">
                Pratinjau Dokumen Resmi A4 — {previewRow.penugasan.guru.nama}
              </h2>
              <div className="flex items-center gap-2">
                <a
                  href={`/api/export/${previewRow.id}?format=pdf`}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                >
                  Unduh PDF
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewRow(null)}
                  aria-label="Tutup pratinjau A4"
                  className="p-1.5 rounded-lg hover:bg-white/10"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-slate-900 text-xs max-h-[75vh] overflow-y-auto">
              <div className="border-b-4 border-double border-slate-800 pb-3 text-center space-y-0.5">
                <p className="font-display font-extrabold text-sm uppercase">
                  BERITA ACARA &amp; RAPOR HASIL SUPERVISI AKADEMIK
                </p>
                <p className="font-bold text-blue-800">
                  SISTEM INFORMASI SUPERVISI &amp; EVALUASI AKADEMIK (GO SUPERVISI)
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div>
                  <div className="font-mono font-bold">
                    No. Registrasi: {previewRow.nomorRegistrasi || `GO-SUPERVISI-${previewRow.id.slice(0, 8).toUpperCase()}`}
                  </div>
                  <div className="text-emerald-800 font-bold mt-0.5">
                    Status: {previewRow.disahkan ? "DISAHKAN PERMANEN (IMMUTABLE)" : "DRAF PENILAIAN"}
                  </div>
                </div>
                <div className="p-2 bg-white border border-slate-300 rounded-lg text-center shrink-0">
                  <QrCode className="w-7 h-7 text-slate-800 mx-auto" aria-hidden="true" />
                  <span className="font-mono text-xs">VERIFIED</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 border border-slate-200 rounded-xl p-3">
                <div><strong>Nama Guru:</strong> {previewRow.penugasan.guru.nama}</div>
                <div><strong>NIP:</strong> {previewRow.penugasan.guru.nip}</div>
                <div><strong>Mata Pelajaran:</strong> {previewRow.penugasan.guru.mapel}</div>
                <div><strong>Skor / Predikat:</strong> {Math.round(previewRow.skorTotal)}/100 ({previewRow.predikat})</div>
              </div>

              <p className="leading-relaxed text-slate-700">{previewRow.kesimpulan}</p>

              <table className="w-full border-collapse border border-slate-300 text-xs">
                <caption className="visually-hidden">Capaian Aspek Supervisi Akademik</caption>
                <thead>
                  <tr className="bg-slate-100">
                    <th scope="col" className="border border-slate-300 p-2 text-left">Aspek</th>
                    <th scope="col" className="border border-slate-300 p-2 text-center w-16">Skor</th>
                    <th scope="col" className="border border-slate-300 p-2 text-left">Analisis</th>
                  </tr>
                </thead>
                <tbody>
                  {parseAspek(previewRow.skorPerAspekJSON).map((a, idx) => (
                    <tr key={idx}>
                      <td className="border border-slate-300 p-2 font-bold">{a.aspek}</td>
                      <td className="border border-slate-300 p-2 text-center font-bold">{Math.round(a.skor)}</td>
                      <td className="border border-slate-300 p-2">{a.alasan}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {previewRow.rtlRekomendasi && (
                <div className="border border-indigo-200 bg-indigo-50/70 rounded-xl p-3 space-y-1">
                  <div className="font-bold uppercase text-indigo-900">Rencana Tindak Lanjut (RTL) Kepala Sekolah</div>
                  <p>{previewRow.rtlRekomendasi}</p>
                  <p className="text-indigo-900">
                    Target: {previewRow.rtlTarget || "-"} • Tenggat: {previewRow.rtlTenggat || "-"} • Progres: {previewRow.rtlProgres || "Belum Dimulai"}
                  </p>
                </div>
              )}

              {previewRow.refleksiPositif && (
                <div className="border border-slate-200 bg-slate-50 rounded-xl p-3 space-y-1">
                  <div className="font-bold uppercase text-slate-800 flex items-center gap-1">
                    <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                    Refleksi Pasca-Observasi Guru
                  </div>
                  <p><strong>Hal Positif:</strong> {previewRow.refleksiPositif}</p>
                  <p><strong>Kendala:</strong> {previewRow.refleksiKendala || "-"}</p>
                  <p><strong>Rencana Aksi:</strong> {previewRow.refleksiAksi || "-"}</p>
                </div>
              )}

              {/* Blok 2 Tanda Tangan Resmi (Guru & Kepala Sekolah) */}
              <div className="grid grid-cols-2 gap-6 pt-6 text-center text-xs">
                <div className="space-y-12">
                  <div>
                    <div>Yang Disupervisi,</div>
                    <div className="font-bold">Guru Mata Pelajaran</div>
                  </div>
                  <div>
                    <div className="font-bold underline">{previewRow.penugasan.guru.nama}</div>
                    <div>NIP. {previewRow.penugasan.guru.nip}</div>
                  </div>
                </div>
                <div className="space-y-12">
                  <div>
                    <div>Disahkan di Sekolah,</div>
                    <div className="font-bold">Kepala Sekolah / Supervisor</div>
                  </div>
                  <div>
                    <div className="font-bold underline">{previewRow.disahkanOleh || "Kepala Sekolah"}</div>
                    <div>NIP. {previewRow.disahkanNip || "-"}</div>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </ModalDialog>

      {/* Modal Tetapkan RTL Kepala Sekolah */}
      <ModalDialog
        open={Boolean(rtlRow)}
        onClose={() => setRtlRow(null)}
        titleId="modal-rtl-kepsek-title"
        className="max-w-lg p-6 space-y-4"
      >
        {rtlRow && (
          <form onSubmit={handleSaveRtl} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h2 id="modal-rtl-kepsek-title" className="font-display font-bold text-lg text-slate-900">
                Tetapkan RTL Pembinaan — {rtlRow.penugasan.guru.nama}
              </h2>
              <button
                type="button"
                onClick={() => setRtlRow(null)}
                aria-label="Tutup modal RTL"
                className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div>
              <label htmlFor="rtl-rekomendasi" className="block text-xs font-bold text-slate-800 mb-1">
                Rekomendasi Pembinaan Kepala Sekolah
              </label>
              <textarea
                id="rtl-rekomendasi"
                required
                rows={3}
                value={rtlRekomendasi}
                onChange={(e) => setRtlRekomendasi(e.target.value)}
                placeholder="Contoh: Pendampingan penyusunan asesmen formatif terintegrasi..."
                className="w-full p-3 rounded-xl border border-slate-400 text-sm"
              />
            </div>
            <div>
              <label htmlFor="rtl-target" className="block text-xs font-bold text-slate-800 mb-1">
                Target Indikator Keberhasilan
              </label>
              <input
                id="rtl-target"
                type="text"
                required
                value={rtlTarget}
                onChange={(e) => setRtlTarget(e.target.value)}
                placeholder="Contoh: Minimal 85% siswa memahami rubrik pembelajaran"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="rtl-tenggat" className="block text-xs font-bold text-slate-800 mb-1">
                  Tenggat Implementasi
                </label>
                <input
                  id="rtl-tenggat"
                  type="text"
                  required
                  value={rtlTenggat}
                  onChange={(e) => setRtlTenggat(e.target.value)}
                  placeholder="Contoh: 14 hari kerja"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="rtl-progres" className="block text-xs font-bold text-slate-800 mb-1">
                  Status Progres RTL
                </label>
                <select
                  id="rtl-progres"
                  value={rtlProgres}
                  onChange={(e) => setRtlProgres(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm bg-white"
                >
                  <option value="Belum Dimulai">Belum Dimulai</option>
                  <option value="Sedang Berjalan">Sedang Berjalan</option>
                  <option value="Selesai Dilaksanakan">Selesai Dilaksanakan</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRtlRow(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={savingRtl}
                className="px-4 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
              >
                {savingRtl && <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />}
                Simpan RTL Kepsek
              </button>
            </div>
          </form>
        )}
      </ModalDialog>
    </div>
  );
}
