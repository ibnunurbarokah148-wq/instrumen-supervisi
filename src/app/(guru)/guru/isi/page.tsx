"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileEdit,
  Award,
  ArrowRight,
  AlertTriangle,
  FolderCheck,
  CalendarPlus,
  X,
  CheckCircle2,
  Loader2,
  Calendar,
} from "lucide-react";
import { getStatusBadgeInfo } from "@/components/WorkflowStepper";
import { ProgressBar } from "@/components/ProgressBar";
import { ModalDialog } from "@/components/ModalDialog";

interface InstrumenAktifItem {
  id: string;
  judul: string;
  deskripsi?: string | null;
  versi: number;
  _count: { pertanyaan: number };
}

interface PenugasanItem {
  id: string;
  status: string;
  tenggat?: string | null;
  topikPembelajaran?: string | null;
  kelasFase?: string | null;
  tanggalObservasi?: string | null;
  dibuatOlehRole?: string | null;
  catatanVerifikasi?: string | null;
  diverifikasiOleh?: string | null;
  instrumen: {
    id: string;
    judul: string;
    deskripsi?: string | null;
    versi: number;
    _count: { pertanyaan: number };
  };
  _count: { jawaban: number };
  hasil?: {
    id: string;
    skorTotal: number;
    predikat: string;
    disahkan: boolean;
  } | null;
}

export default function GuruIsiListPage() {
  const [penugasan, setPenugasan] = useState<PenugasanItem[]>([]);
  const [instrumenAktif, setInstrumenAktif] = useState<InstrumenAktifItem[]>([]);
  const [perangkatStatus, setPerangkatStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Modal ajukan jadwal supervisi mandiri
  const [showProposeModal, setShowProposeModal] = useState(false);
  const [proposeInstrumenId, setProposeInstrumenId] = useState("");
  const [topikPembelajaran, setTopikPembelajaran] = useState("");
  const [kelasFase, setKelasFase] = useState("");
  const [tanggalObservasi, setTanggalObservasi] = useState("");
  const [proposing, setProposing] = useState(false);
  const [proposeError, setProposeError] = useState("");
  const [proposeSuccess, setProposeSuccess] = useState("");

  const loadList = async () => {
    try {
      const r = await fetch("/api/guru/dashboard");
      const d = await r.json();
      setPenugasan(d.penugasan || []);
      const activeList: InstrumenAktifItem[] = d.instrumenAktif || [];
      setInstrumenAktif(activeList);
      if (activeList.length > 0 && !proposeInstrumenId) {
        setProposeInstrumenId(activeList[0].id);
      }
      setPerangkatStatus(d.perangkatTerbaru?.statusVerifikasi || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleProposeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProposeError("");
    setProposing(true);
    try {
      const res = await fetch("/api/guru/penugasan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instrumenId: proposeInstrumenId,
          topikPembelajaran,
          kelasFase,
          tanggalObservasi,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengajukan jadwal supervisi.");
      }
      setShowProposeModal(false);
      setTopikPembelajaran("");
      setKelasFase("");
      setTanggalObservasi("");
      setProposeSuccess(json.message || "Pengajuan jadwal supervisi berhasil dibuat.");
      await loadList();
    } catch (err: unknown) {
      setProposeError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setProposing(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-3" role="status" aria-live="polite">
        <span className="visually-hidden">Memuat daftar instrumen supervisi...</span>
        <div className="h-28 rounded-2xl bg-white border border-slate-200 motion-safe:animate-pulse" />
        <div className="h-28 rounded-2xl bg-white border border-slate-200 motion-safe:animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl text-slate-900">
            Instrumen Evaluasi Diri Guru
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Isi skor keterlaksanaan (skala 1–4), catatan refleksi, dan tautan
            bukti untuk diverifikasi dan dinilai oleh Kepala Sekolah.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Link
            href="/guru/perangkat"
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <FolderCheck className="w-4 h-4 text-blue-700" aria-hidden="true" />
            Perangkat:{" "}
            <span className="uppercase">
              {perangkatStatus === "lengkap"
                ? "Lengkap"
                : perangkatStatus === "revisi" || perangkatStatus === "perlu_revisi"
                ? "Revisi"
                : perangkatStatus
                ? "Menunggu"
                : "Belum Ada"}
            </span>
          </Link>
          <button
            type="button"
            onClick={() => {
              setProposeError("");
              setShowProposeModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            <CalendarPlus className="w-4 h-4" aria-hidden="true" />
            Ajukan Jadwal Supervisi
          </button>
        </div>
      </div>

      {proposeSuccess && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{proposeSuccess}</span>
        </div>
      )}

      {penugasan.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-slate-200">
          <FileEdit className="w-10 h-10 text-slate-400 mx-auto mb-2" aria-hidden="true" />
          <p className="font-bold text-slate-800 text-sm">
            Belum ada penugasan instrumen supervisi aktif.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {penugasan.map((p) => {
            const badge = getStatusBadgeInfo(p.status, p.hasil?.disahkan);
            const totalQ = p.instrumen._count.pertanyaan || 1;
            const answered = Math.min(p._count.jawaban, totalQ);
            const progress = Math.round((answered / totalQ) * 100);
            const isFinished =
              p.status === "selesai" ||
              p.status === "tindak_lanjut" ||
              p.hasil?.disahkan;

            return (
              <div
                key={p.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-xs font-semibold text-slate-600">
                        Versi {p.instrumen.versi} • {totalQ} Indikator
                      </span>
                      {p.dibuatOlehRole === "guru" && (
                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold">
                          Ajuan Mandiri
                        </span>
                      )}
                    </div>
                    <h2 className="font-display font-bold text-base sm:text-lg text-slate-900">
                      {p.instrumen.judul}
                    </h2>
                    {(p.topikPembelajaran || p.kelasFase || p.tanggalObservasi) && (
                      <p className="text-xs font-semibold text-slate-700 flex flex-wrap items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                        <span>
                          {[
                            p.topikPembelajaran,
                            p.kelasFase ? `Kelas ${p.kelasFase}` : null,
                            p.tanggalObservasi ? `Jadwal: ${p.tanggalObservasi}` : null,
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      </p>
                    )}
                    {p.instrumen.deskripsi && (
                      <p className="text-xs text-slate-600 max-w-2xl">
                        {p.instrumen.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {isFinished ? (
                      <Link
                        href={`/guru/hasil/${p.id}`}
                        className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <Award className="w-4 h-4" aria-hidden="true" />
                        Lihat Rapor Resmi
                      </Link>
                    ) : (
                      <Link
                        href={`/guru/isi/${p.id}`}
                        className="px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                      >
                        {p.status === "perlu_revisi"
                          ? "Perbaiki Evaluasi Diri"
                          : p.status === "draft"
                          ? "Lanjutkan Pengisian"
                          : p.status === "dalam_penilaian"
                          ? "Tinjau Jawaban"
                          : "Mulai Isi Instrumen"}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>

                {p.status === "perlu_revisi" && p.catatanVerifikasi && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <strong>Catatan Pengembalian ({p.diverifikasiOleh || "Kepala Sekolah"}):</strong>{" "}
                      {p.catatanVerifikasi}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>Progres Pengisian Indikator</span>
                    <span>
                      {answered}/{totalQ} ({progress}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={progress}
                    max={100}
                    label={`Progres pengisian ${p.instrumen.judul}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={showProposeModal}
        onClose={() => setShowProposeModal(false)}
        titleId="modal-propose-title"
        className="max-w-lg p-0 overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-slate-900 text-white">
          <h2 id="modal-propose-title" className="font-bold text-sm flex items-center gap-2">
            <CalendarPlus className="w-4 h-4 text-sky-400" aria-hidden="true" />
            Ajukan Jadwal Supervisi Akademik
          </h2>
          <button
            type="button"
            onClick={() => setShowProposeModal(false)}
            aria-label="Tutup modal pengajuan jadwal"
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleProposeSubmit} className="p-5 space-y-4">
          {proposeError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold"
            >
              {proposeError}
            </div>
          )}

          <div>
            <label
              htmlFor="propose-instrumen"
              className="block text-xs font-bold text-slate-800 mb-1"
            >
              Pilih Instrumen Supervisi Aktif
            </label>
            <select
              id="propose-instrumen"
              required
              value={proposeInstrumenId}
              onChange={(e) => setProposeInstrumenId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 bg-white text-sm text-slate-900"
            >
              {instrumenAktif.length === 0 ? (
                <option value="">Belum ada instrumen aktif</option>
              ) : (
                instrumenAktif.map((ins) => (
                  <option key={ins.id} value={ins.id}>
                    {ins.judul} (Versi {ins.versi} • {ins._count.pertanyaan} indikator)
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label
              htmlFor="propose-topik"
              className="block text-xs font-bold text-slate-800 mb-1"
            >
              Topik / Materi Pembelajaran
            </label>
            <input
              id="propose-topik"
              type="text"
              required
              minLength={3}
              value={topikPembelajaran}
              onChange={(e) => setTopikPembelajaran(e.target.value)}
              placeholder="Contoh: Metabolisme Sel & Respirasi Aerob"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="propose-kelas"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Kelas / Fase
              </label>
              <input
                id="propose-kelas"
                type="text"
                required
                minLength={2}
                value={kelasFase}
                onChange={(e) => setKelasFase(e.target.value)}
                placeholder="Contoh: XI-IPA / Fase F"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="propose-tanggal"
                className="block text-xs font-bold text-slate-800 mb-1"
              >
                Usulan Tanggal Observasi
              </label>
              <input
                id="propose-tanggal"
                type="date"
                required
                value={tanggalObservasi}
                onChange={(e) => setTanggalObservasi(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowProposeModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={proposing || !proposeInstrumenId}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {proposing && <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />}
              Buat Pengajuan Supervisi
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
