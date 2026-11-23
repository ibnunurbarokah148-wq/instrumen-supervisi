"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Save,
  Send,
  AlertTriangle,
  Clock,
  Lock,
  ChevronDown,
  ChevronUp,
  FolderCheck,
} from "lucide-react";
import { WorkflowStepper } from "@/components/WorkflowStepper";

interface PertanyaanItem {
  id: string;
  urutan: number;
  aspek: string;
  tipe: string;
  bobot: number;
  wajib: boolean;
  teks: string;
  opsiJSON: string;
}

interface AnswerEntry {
  nilai: string;
  catatan: string;
  buktiUrl: string;
}

interface PenugasanDetail {
  id: string;
  status: string;
  catatanVerifikasi?: string | null;
  diverifikasiOleh?: string | null;
  instrumen: {
    id: string;
    judul: string;
    deskripsi?: string | null;
    versi: number;
    pertanyaan: PertanyaanItem[];
  };
  jawaban: Array<{
    pertanyaanId: string;
    nilaiJSON: string;
  }>;
  hasil?: {
    id: string;
    disahkan: boolean;
    rtlRekomendasi?: string | null;
  } | null;
}

function normalizeAnswer(raw: string): AnswerEntry {
  try {
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      "nilai" in parsed
    ) {
      return {
        nilai: parsed.nilai === null || parsed.nilai === undefined ? "" : String(parsed.nilai),
        catatan: typeof parsed.catatan === "string" ? parsed.catatan : "",
        buktiUrl: typeof parsed.buktiUrl === "string" ? parsed.buktiUrl : "",
      };
    }
    if (Array.isArray(parsed)) {
      return { nilai: parsed.join(", "), catatan: "", buktiUrl: "" };
    }
    return {
      nilai: parsed === null || parsed === undefined ? "" : String(parsed),
      catatan: "",
      buktiUrl: "",
    };
  } catch {
    return { nilai: raw, catatan: "", buktiUrl: "" };
  }
}

export default function IsiInstrumenPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const penugasanId = params.id;

  const [detail, setDetail] = useState<PenugasanDetail | null>(null);
  const [perangkat, setPerangkat] = useState<{
    judulPembelajaran: string;
    statusVerifikasi: string;
  } | null>(null);
  const [answers, setAnswers] = useState<Record<string, AnswerEntry>>({});
  const [expandedNotes, setExpandedNotes] = useState<Record<string, boolean>>({});
  const [activeAspectIdx, setActiveAspectIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [savingDraft, setSavingDraft] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const [submittingVerif, setSubmittingVerif] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch(`/api/guru/penugasan/${penugasanId}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Gagal memuat instrumen.");
        return d;
      })
      .then((d) => {
        const p: PenugasanDetail = d.penugasan;
        setDetail(p);
        setPerangkat(d.perangkatTerbaru || null);

        if (p.hasil?.disahkan || p.status === "selesai" || p.status === "tindak_lanjut") {
          router.replace(`/guru/hasil/${penugasanId}`);
          return;
        }

        const initAnswers: Record<string, AnswerEntry> = {};
        const initExpanded: Record<string, boolean> = {};
        for (const j of p.jawaban || []) {
          const entry = normalizeAnswer(j.nilaiJSON);
          initAnswers[j.pertanyaanId] = entry;
          if (entry.catatan || entry.buktiUrl) {
            initExpanded[j.pertanyaanId] = true;
          }
        }
        setAnswers(initAnswers);
        setExpandedNotes(initExpanded);
      })
      .catch((e) => setErrorMsg(e.message))
      .finally(() => setLoading(false));
  }, [penugasanId, router]);

  const aspectGroups = useMemo(() => {
    if (!detail) return [];
    const groups: { aspek: string; items: PertanyaanItem[] }[] = [];
    for (const q of detail.instrumen.pertanyaan) {
      const existing = groups.find((g) => g.aspek === q.aspek);
      if (existing) existing.items.push(q);
      else groups.push({ aspek: q.aspek, items: [q] });
    }
    return groups;
  }, [detail]);

  const scheduleAutoSave = (nextAnswers: Record<string, AnswerEntry>) => {
    if (autoSaveTimerRef.current) clearTimeout(autoSaveTimerRef.current);
    autoSaveTimerRef.current = setTimeout(async () => {
      try {
        setSavingDraft(true);
        const res = await fetch(`/api/guru/penugasan/${penugasanId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "draft", answers: nextAnswers }),
        });
        if (res.ok) {
          setLastSaved(
            new Date().toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            })
          );
        }
      } finally {
        setSavingDraft(false);
      }
    }, 1000);
  };

  const updateAnswerField = (
    pertanyaanId: string,
    patch: Partial<AnswerEntry>
  ) => {
    setErrorMsg("");
    setAnswers((prev) => {
      const current = prev[pertanyaanId] || {
        nilai: "",
        catatan: "",
        buktiUrl: "",
      };
      const next = {
        ...prev,
        [pertanyaanId]: { ...current, ...patch },
      };
      scheduleAutoSave(next);
      return next;
    });
  };

  const handleSaveDraftManual = async () => {
    setSavingDraft(true);
    setErrorMsg("");
    try {
      const res = await fetch(`/api/guru/penugasan/${penugasanId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "draft", answers }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan draf.");
      setLastSaved(
        new Date().toLocaleTimeString("id-ID", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
      setSuccessMsg("Draf evaluasi diri berhasil disimpan.");
    } catch (e: unknown) {
      setErrorMsg(e instanceof Error ? e.message : "Gagal menyimpan draf.");
    } finally {
      setSavingDraft(false);
    }
  };

  const validateRequired = (): boolean => {
    if (!detail) return false;
    for (const q of detail.instrumen.pertanyaan) {
      if (q.wajib) {
        const val = answers[q.id]?.nilai?.trim();
        if (!val) {
          const idx = aspectGroups.findIndex((g) => g.aspek === q.aspek);
          if (idx >= 0) setActiveAspectIdx(idx);
          setErrorMsg(
            `Indikator wajib nomor ${q.urutan} pada aspek "${q.aspek}" belum diisi.`
          );
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmitVerifikasi = async () => {
    if (!validateRequired()) return;
    setErrorMsg("");
    setSuccessMsg("");
    setSubmittingVerif(true);
    try {
      const res = await fetch(`/api/guru/penugasan/${penugasanId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_verifikasi",
          answers,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal mengajukan verifikasi.");
      setSuccessMsg(
        json.message ||
          "Evaluasi diri berhasil diajukan ke Kepala Sekolah untuk tahap verifikasi & penilaian."
      );
      setDetail((prev) =>
        prev
          ? { ...prev, status: json.status || "menunggu_verifikasi", catatanVerifikasi: null }
          : prev
      );
    } catch (e: unknown) {
      setErrorMsg(
        e instanceof Error ? e.message : "Gagal mengirim pengajuan verifikasi."
      );
    } finally {
      setSubmittingVerif(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="p-10 text-center space-y-3 bg-white rounded-2xl border border-slate-200"
      >
        <Loader2 className="w-8 h-8 motion-safe:animate-spin text-blue-700 mx-auto" aria-hidden="true" />
        <p className="text-sm font-bold text-slate-700">
          Memuat instrumen supervisi akademik...
        </p>
      </div>
    );
  }

  if (!detail) {
    return (
      <div
        role="alert"
        className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm"
      >
        {errorMsg || "Instrumen tidak ditemukan."}
      </div>
    );
  }

  const currentGroup = aspectGroups[activeAspectIdx];
  const totalQ = detail.instrumen.pertanyaan.length;
  const filledCount = detail.instrumen.pertanyaan.filter(
    (q) => answers[q.id]?.nilai?.trim()
  ).length;
  const isLocked = Boolean(detail.hasil?.disahkan);

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb & Status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/guru/isi"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Kembali ke Daftar Instrumen
        </Link>

        <div className="flex items-center gap-2 text-xs" aria-live="polite">
          {savingDraft ? (
            <span className="inline-flex items-center gap-1 text-blue-700 font-bold">
              <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />
              Menyimpan draf...
            </span>
          ) : lastSaved ? (
            <span className="inline-flex items-center gap-1 text-emerald-800 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Draf tersimpan ({lastSaved})
            </span>
          ) : null}
        </div>
      </div>

      {/* Header Instrumen + Stepper */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-lg sm:text-xl text-slate-900">
              {detail.instrumen.judul}
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Terisi {filledCount} dari {totalQ} indikator • Skala Rubrik 1–4
              Standar Proses
            </p>
          </div>
          {perangkat ? (
            <Link
              href="/guru/perangkat"
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 shrink-0 ${
                perangkat.statusVerifikasi === "lengkap"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                  : perangkat.statusVerifikasi === "perlu_revisi"
                  ? "bg-rose-50 border-rose-200 text-rose-900"
                  : "bg-amber-50 border-amber-200 text-amber-900"
              }`}
            >
              <FolderCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Perangkat:{" "}
              {perangkat.statusVerifikasi === "lengkap"
                ? "Lengkap"
                : perangkat.statusVerifikasi === "perlu_revisi"
                ? "Perlu Revisi"
                : "Menunggu Verifikasi"}
            </Link>
          ) : (
            <Link
              href="/guru/perangkat"
              className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold inline-flex items-center gap-1.5 shrink-0"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              Belum Ada Perangkat Ajar
            </Link>
          )}
        </div>

        <WorkflowStepper
          status={detail.status}
          disahkan={detail.hasil?.disahkan}
          hasRtl={Boolean(detail.hasil?.rtlRekomendasi)}
        />

        {detail.status === "perlu_revisi" && detail.catatanVerifikasi && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-950">
            <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="font-bold">
                Catatan Revisi ({detail.diverifikasiOleh || "Kepala Sekolah"}):
              </strong>{" "}
              {detail.catatanVerifikasi}
            </div>
          </div>
        )}

        {detail.status === "menunggu_verifikasi" && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-950">
            <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              Berkas evaluasi diri Anda sedang{" "}
              <strong>Menunggu Verifikasi Kepala Sekolah</strong>. Anda tetap
              dapat menyempurnakan catatan sebelum Kepala Sekolah mengesahkan
              penilaian akhir.
            </div>
          </div>
        )}

        {isLocked && (
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-2 text-xs text-emerald-950">
            <span className="inline-flex items-center gap-2 font-bold">
              <Lock className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              Laporan ini telah disahkan permanen (Immutable).
            </span>
            <Link
              href={`/guru/hasil/${penugasanId}`}
              className="underline font-bold"
            >
              Buka Rapor Resmi
            </Link>
          </div>
        )}
      </div>

      {/* Navigasi Aspek */}
      <div
        role="group"
        aria-label="Pilih aspek instrumen"
        className="flex flex-wrap gap-2"
      >
        {aspectGroups.map((g, idx) => {
          const doneInGroup = g.items.filter((q) => answers[q.id]?.nilai?.trim()).length;
          const active = idx === activeAspectIdx;
          return (
            <button
              key={g.aspek}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveAspectIdx(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 ${
                active
                  ? "bg-blue-700 text-white border-blue-700 shadow-sm"
                  : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"
              }`}
            >
              <span>
                {idx + 1}. {g.aspek}
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-xs ${
                  active ? "bg-blue-800 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {doneInGroup}/{g.items.length}
              </span>
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm font-medium flex items-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Daftar Pertanyaan pada Aspek Aktif */}
      {currentGroup && (
        <section className="space-y-4">
          <h2 className="font-display font-bold text-base text-slate-900">
            Aspek {activeAspectIdx + 1}: {currentGroup.aspek}
          </h2>
          {currentGroup.items.map((q) => {
            const entry = answers[q.id] || { nilai: "", catatan: "", buktiUrl: "" };
            let opsi: string[] = [];
            try {
              opsi = JSON.parse(q.opsiJSON || "[]");
            } catch {
              opsi = [];
            }

            const showNotes = Boolean(expandedNotes[q.id]);

            return (
              <div
                key={q.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider">
                      Indikator #{q.urutan} • {q.aspek}{" "}
                      {q.wajib ? "• Wajib" : "• Opsional"}
                    </span>
                    <h3 className="font-semibold text-sm sm:text-base text-slate-900 mt-1 leading-snug">
                      {q.teks}
                    </h3>
                  </div>
                </div>

                {/* Input sesuai Tipe Pertanyaan */}
                {q.tipe === "skala" && (
                  <fieldset className="space-y-2.5 border-0 p-0 m-0" disabled={isLocked}>
                    <legend className="visually-hidden">
                      Skor untuk indikator {q.urutan}: {q.teks}
                    </legend>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(opsi.length > 0
                        ? opsi
                        : [
                            "1 - Kurang",
                            "2 - Cukup",
                            "3 - Baik",
                            "4 - Amat Baik",
                          ]
                      ).map((label, idx) => {
                        const scoreVal = String(idx + 1);
                        const selected = entry.nilai === scoreVal;
                        const shortTitle = label.split(":")[0] || `Skala ${scoreVal}`;
                        const desc = label.includes(":")
                          ? label.split(":").slice(1).join(":").trim()
                          : "";
                        return (
                          <label
                            key={scoreVal}
                            className={`block p-3 rounded-xl border text-left transition cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 ${
                              selected
                                ? "bg-blue-700 border-blue-700 text-white shadow-sm"
                                : "bg-slate-50 border-slate-300 hover:border-blue-500 text-slate-900"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              value={scoreVal}
                              checked={selected}
                              disabled={isLocked}
                              required={q.wajib}
                              onChange={() =>
                                updateAnswerField(q.id, { nilai: scoreVal })
                              }
                              className="visually-hidden"
                            />
                            <div className="font-display font-bold text-xs sm:text-sm">
                              {shortTitle}
                            </div>
                            {desc && (
                              <div
                                className={`text-xs mt-1 leading-snug ${
                                  selected ? "text-blue-50" : "text-slate-600"
                                }`}
                              >
                                {desc}
                              </div>
                            )}
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {q.tipe === "ya_tidak" && (
                  <fieldset className="flex flex-wrap gap-3 border-0 p-0 m-0" disabled={isLocked}>
                    <legend className="visually-hidden">
                      Pilihan untuk indikator {q.urutan}: {q.teks}
                    </legend>
                    {["Ya, Terlaksana", "Tidak Terlaksana"].map((opt) => {
                      const selected = entry.nilai === opt;
                      return (
                        <label
                          key={opt}
                          className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 ${
                            selected
                              ? "bg-blue-700 border-blue-700 text-white"
                              : "bg-slate-50 border-slate-300 hover:border-blue-500 text-slate-800"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            value={opt}
                            checked={selected}
                            disabled={isLocked}
                            required={q.wajib}
                            onChange={() => updateAnswerField(q.id, { nilai: opt })}
                            className="visually-hidden"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </fieldset>
                )}

                {q.tipe === "pilihan_ganda" && (
                  <fieldset className="space-y-2 border-0 p-0 m-0" disabled={isLocked}>
                    <legend className="visually-hidden">
                      Pilihan ganda untuk indikator {q.urutan}: {q.teks}
                    </legend>
                    {opsi.map((opt) => {
                      const selected = entry.nilai === opt;
                      return (
                        <label
                          key={opt}
                          className={`block w-full text-left px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-medium transition cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-600 ${
                            selected
                              ? "bg-blue-700 border-blue-700 text-white"
                              : "bg-slate-50 border-slate-300 hover:border-blue-500 text-slate-800"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            value={opt}
                            checked={selected}
                            disabled={isLocked}
                            required={q.wajib}
                            onChange={() => updateAnswerField(q.id, { nilai: opt })}
                            className="visually-hidden"
                          />
                          {opt}
                        </label>
                      );
                    })}
                  </fieldset>
                )}

                {(q.tipe === "isian_singkat" || q.tipe === "esai") && (
                  <div>
                    <label htmlFor={`answer-${q.id}`} className="visually-hidden">
                      Jawaban indikator {q.urutan}: {q.teks}
                    </label>
                    <textarea
                      id={`answer-${q.id}`}
                      rows={q.tipe === "esai" ? 4 : 2}
                      disabled={isLocked}
                      required={q.wajib}
                      value={entry.nilai}
                      onChange={(e) =>
                        updateAnswerField(q.id, { nilai: e.target.value })
                      }
                      placeholder="Tuliskan deskripsi keterlaksanaan dan refleksi objektif Anda..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                    />
                  </div>
                )}

                {/* Drawer Catatan Keterlaksanaan & Link Bukti */}
                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    aria-expanded={showNotes}
                    aria-controls={`notes-panel-${q.id}`}
                    onClick={() =>
                      setExpandedNotes((prev) => ({
                        ...prev,
                        [q.id]: !prev[q.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
                  >
                    {showNotes ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {showNotes
                      ? "Tutup Catatan & Tautan Bukti"
                      : "Tambah Catatan Refleksi & Tautan Bukti Pembelajaran"}
                  </button>

                  {showNotes && (
                    <div
                      id={`notes-panel-${q.id}`}
                      className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3"
                    >
                      <div>
                        <label
                          htmlFor={`catatan-${q.id}`}
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Catatan Keterlaksanaan / Praktik Nyata
                        </label>
                        <textarea
                          id={`catatan-${q.id}`}
                          rows={2}
                          disabled={isLocked}
                          value={entry.catatan}
                          onChange={(e) =>
                            updateAnswerField(q.id, { catatan: e.target.value })
                          }
                          placeholder="Contoh: Menggunakan media simulasi PhET di kelas VIII-B..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor={`bukti-${q.id}`}
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          Tautan Bukti Pendukung (Drive / Foto / Video)
                        </label>
                        <input
                          id={`bukti-${q.id}`}
                          type="url"
                          disabled={isLocked}
                          value={entry.buktiUrl}
                          onChange={(e) =>
                            updateAnswerField(q.id, { buktiUrl: e.target.value })
                          }
                          placeholder="https://drive.google.com/..."
                          className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* Footer Navigasi & Aksi Submit */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={activeAspectIdx === 0}
            onClick={() => setActiveAspectIdx((i) => Math.max(0, i - 1))}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 disabled:opacity-40 inline-flex items-center gap-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Aspek Sebelumnya
          </button>
          <button
            type="button"
            disabled={activeAspectIdx >= aspectGroups.length - 1}
            onClick={() =>
              setActiveAspectIdx((i) =>
                Math.min(aspectGroups.length - 1, i + 1)
              )
            }
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-800 disabled:opacity-40 inline-flex items-center gap-1"
          >
            Aspek Berikutnya
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={savingDraft || isLocked}
            onClick={handleSaveDraftManual}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            Simpan Draf
          </button>

          <button
            type="button"
            disabled={submittingVerif || isLocked}
            onClick={handleSubmitVerifikasi}
            className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60 shadow-sm"
          >
            {submittingVerif ? (
              <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />
            ) : (
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            Ajukan Verifikasi Kepala Sekolah
          </button>
        </div>
      </div>
    </div>
  );
}
