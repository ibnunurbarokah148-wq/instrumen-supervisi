"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ClipboardCheck,
  Sparkles,
  Lock,
  Save,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Loader2,
  AlertCircle,
  FileDown,
} from "lucide-react";
import { WorkflowStepper, getStatusBadgeInfo } from "@/components/WorkflowStepper";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface PertanyaanItem {
  id: string;
  urutan: number;
  aspek: string;
  teks: string;
  bobot: number;
}

interface JawabanRaw {
  pertanyaanId: string;
  nilaiJSON: string;
}

interface ParsedJawaban {
  nilai: string;
  catatan: string;
  buktiUrl: string;
  skorKepsek?: number;
  catatanKepsek?: string;
}

interface PenugasanFull {
  id: string;
  status: string;
  topikPembelajaran?: string | null;
  kelasFase?: string | null;
  tanggalObservasi?: string | null;
  catatanVerifikasi?: string | null;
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
    pertanyaan: PertanyaanItem[];
  };
  jawaban: JawabanRaw[];
  perangkatTerbaru?: {
    id: string;
    judulPembelajaran: string;
    statusVerifikasi: string;
  } | null;
  hasil?: {
    id: string;
    skorTotal: number;
    predikat: string;
    kesimpulan: string;
    kekuatanJSON: string;
    sarannyaJSON: string;
    catatanAdmin?: string | null;
    disahkan: boolean;
    disahkanOleh?: string | null;
    disahkanPada?: string | null;
    nomorRegistrasi?: string | null;
    rtlRekomendasi?: string | null;
    updatedAt?: string;
  } | null;
}

function parseRawAnswer(raw?: string): ParsedJawaban {
  if (!raw) return { nilai: "", catatan: "", buktiUrl: "" };
  try {
    const p = JSON.parse(raw);
    if (typeof p === "object" && p !== null) {
      return {
        nilai: String(p.nilai ?? ""),
        catatan: String(p.catatan ?? ""),
        buktiUrl: String(p.buktiUrl ?? ""),
        skorKepsek: typeof p.skorKepsek === "number" ? p.skorKepsek : undefined,
        catatanKepsek: typeof p.catatanKepsek === "string" ? p.catatanKepsek : undefined,
      };
    }
    return { nilai: String(p), catatan: "", buktiUrl: "" };
  } catch {
    return { nilai: raw, catatan: "", buktiUrl: "" };
  }
}

function getPredikat(skor: number): string {
  if (skor >= 91) return "Amat Baik";
  if (skor >= 81) return "Baik";
  if (skor >= 71) return "Cukup";
  return "Kurang";
}

export default function KepsekPenilaianPage() {
  const [penugasanList, setPenugasanList] = useState<PenugasanFull[]>([]);
  const [bobotAspek, setBobotAspek] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [queueFilter, setQueueFilter] = useState("semua");
  const [selectedId, setSelectedId] = useState("");

  const [observasi, setObservasi] = useState<
    Record<string, { skorKepsek: number; catatanKepsek: string }>
  >({});
  const [catatanAdmin, setCatatanAdmin] = useState("");
  const [kesimpulanBaru, setKesimpulanBaru] = useState("");
  const [kekuatanText, setKekuatanText] = useState("");
  const [saranText, setSaranText] = useState("");
  const [verifNote, setVerifNote] = useState("");

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [confirmEndorse, setConfirmEndorse] = useState(false);
  const [notif, setNotif] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = async (preferredId?: string) => {
    try {
      const res = await fetch("/api/kepsek/hasil");
      const d = await res.json();
      const list: PenugasanFull[] = d.penugasan || [];
      setPenugasanList(list);
      setBobotAspek(d.bobotAspek || {});
      const targetId =
        preferredId && list.some((p) => p.id === preferredId)
          ? preferredId
          : selectedId && list.some((p) => p.id === selectedId)
          ? selectedId
          : list[0]?.id || "";
      setSelectedId(targetId);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlId = new URLSearchParams(window.location.search).get("penugasanId") || undefined;
    loadData(urlId);
  }, []);

  const selected = useMemo(
    () => penugasanList.find((p) => p.id === selectedId) || null,
    [penugasanList, selectedId]
  );

  useEffect(() => {
    if (!selected) return;
    const jMap = new Map(selected.jawaban.map((j) => [j.pertanyaanId, parseRawAnswer(j.nilaiJSON)]));
    const nextObs: Record<string, { skorKepsek: number; catatanKepsek: string }> = {};
    for (const q of selected.instrumen.pertanyaan) {
      const parsed = jMap.get(q.id);
      const fallbackGuru = Number(parsed?.nilai);
      nextObs[q.id] = {
        skorKepsek:
          parsed?.skorKepsek ??
          (fallbackGuru >= 1 && fallbackGuru <= 4 ? fallbackGuru : 3),
        catatanKepsek: parsed?.catatanKepsek || "",
      };
    }
    setObservasi(nextObs);
    setCatatanAdmin(selected.hasil?.catatanAdmin || "");
    setKesimpulanBaru(selected.hasil?.kesimpulan || "");
    setVerifNote(selected.catatanVerifikasi || "");

    try {
      const kArr = JSON.parse(selected.hasil?.kekuatanJSON || "[]");
      setKekuatanText(Array.isArray(kArr) ? kArr.join("\n") : "");
    } catch {
      setKekuatanText("");
    }
    try {
      const sArr = JSON.parse(selected.hasil?.sarannyaJSON || "[]");
      setSaranText(Array.isArray(sArr) ? sArr.join("\n") : "");
    } catch {
      setSaranText("");
    }
    setNotif(null);
  }, [selected?.id, selected?.hasil?.updatedAt, selected?.status]);

  const liveCalc = useMemo(() => {
    if (!selected) return { aspekList: [] as { aspek: string; skor: number; weight: number }[], total: 0 };
    const grp = new Map<string, { sum: number; count: number }>();
    for (const q of selected.instrumen.pertanyaan) {
      const score = observasi[q.id]?.skorKepsek ?? 3;
      const cur = grp.get(q.aspek) || { sum: 0, count: 0 };
      cur.sum += Math.max(1, Math.min(4, score));
      cur.count += 1;
      grp.set(q.aspek, cur);
    }
    let wSum = 0;
    let wTotal = 0;
    const aspekList: { aspek: string; skor: number; weight: number }[] = [];
    for (const [aspek, st] of grp.entries()) {
      const skor = st.count > 0 ? Math.round((st.sum / (st.count * 4)) * 100) : 0;
      const weight = Number(bobotAspek[aspek] ?? 25);
      wSum += skor * weight;
      wTotal += weight;
      aspekList.push({ aspek, skor, weight });
    }
    const total = wTotal > 0 ? Number((wSum / wTotal).toFixed(1)) : 0;
    return { aspekList, total };
  }, [selected, observasi, bobotAspek]);

  const filteredQueue = penugasanList.filter((p) => {
    if (queueFilter === "menunggu_verifikasi") return p.status === "menunggu_verifikasi";
    if (queueFilter === "dalam_penilaian") return p.status === "dalam_penilaian";
    if (queueFilter === "menunggu_pengesahan") return p.status === "menunggu_pengesahan";
    if (queueFilter === "disahkan") return Boolean(p.hasil?.disahkan);
    return true;
  });

  const handleVerifikasiPenugasan = async (status: "dalam_penilaian" | "perlu_revisi") => {
    if (!selected) return;
    if (status === "perlu_revisi" && !verifNote.trim()) {
      setNotif({ type: "err", text: "Catatan alasan revisi wajib diisi saat mengembalikan berkas." });
      return;
    }
    setBusyAction(status);
    setNotif(null);
    try {
      const res = await fetch("/api/kepsek/hasil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verifikasi_penugasan",
          penugasanId: selected.id,
          status,
          catatanVerifikasi: verifNote.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal memperbarui verifikasi.");
      setNotif({ type: "ok", text: json.message });
      await loadData(selected.id);
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal memverifikasi." });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunAI = async () => {
    if (!selected) return;
    setBusyAction("ai");
    setNotif(null);
    try {
      const res = await fetch("/api/kepsek/hasil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "evaluasi_ai_kepsek",
          penugasanId: selected.id,
          observasi,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menjalankan AI Co-Evaluator.");
      setNotif({ type: "ok", text: json.message });
      await loadData(selected.id);
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "AI Co-Evaluator gagal." });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveOrEndorse = async (action: "simpan_penilaian" | "sahkan_laporan") => {
    if (!selected) return;
    setBusyAction(action);
    setConfirmEndorse(false);
    setNotif(null);
    try {
      const kekuatanBaru = kekuatanText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const saranBaru = saranText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch("/api/kepsek/hasil", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          hasilId: selected.hasil?.id,
          penugasanId: selected.id,
          observasi,
          catatanAdmin,
          kesimpulanBaru: kesimpulanBaru.trim() || undefined,
          kekuatanBaru: kekuatanBaru.length > 0 ? kekuatanBaru : undefined,
          saranBaru: saranBaru.length > 0 ? saranBaru : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan penilaian.");
      setNotif({ type: "ok", text: json.message });
      await loadData(selected.id);
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal memproses laporan." });
    } finally {
      setBusyAction(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-slate-200" role="status">
        <Loader2 className="w-7 h-7 motion-safe:animate-spin text-emerald-700 mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold text-slate-600 mt-2">Memuat workspace penilaian Kepala Sekolah...</p>
      </div>
    );
  }

  const isLocked = Boolean(selected?.hasil?.disahkan);
  const jMap = new Map(
    (selected?.jawaban || []).map((j) => [j.pertanyaanId, parseRawAnswer(j.nilaiJSON)])
  );

  const groupedQuestions = new Map<string, PertanyaanItem[]>();
  for (const q of selected?.instrumen.pertanyaan || []) {
    const arr = groupedQuestions.get(q.aspek) || [];
    arr.push(q);
    groupedQuestions.set(q.aspek, arr);
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
            <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
            Observasi Klinis • AI Co-Evaluator • Pengesahan Permanen
          </div>
          <h2 className="font-display font-extrabold text-xl text-slate-900">
            Penilaian Observasi Kelas &amp; Pengesahan Rapor Guru
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Bandingkan evaluasi diri guru dengan observasi lapangan Anda (rubrik 1–4 berbobot), gunakan AI Co-Evaluator sebagai draf analisis, lalu sahkan laporan secara permanen.
          </p>
        </div>
        <div role="group" aria-label="Filter antrean supervisi" className="flex flex-wrap gap-1.5">
          {[
            { k: "semua", l: "Semua" },
            { k: "menunggu_verifikasi", l: "Verifikasi" },
            { k: "dalam_penilaian", l: "Penilaian" },
            { k: "menunggu_pengesahan", l: "Siap Sah" },
            { k: "disahkan", l: "Disahkan" },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              aria-pressed={queueFilter === t.k}
              onClick={() => setQueueFilter(t.k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                queueFilter === t.k
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Daftar Antrean Kiri */}
        <aside aria-label="Antrean Guru Supervisi" className="lg:col-span-4 space-y-2.5">
          {filteredQueue.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-white border border-slate-200 text-xs text-slate-600">
              Tidak ada penugasan pada filter ini.
            </div>
          ) : (
            filteredQueue.map((item) => {
              const badge = getStatusBadgeInfo(item.status, item.hasil?.disahkan);
              const active = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left rounded-2xl p-4 border transition space-y-1.5 ${
                    active
                      ? "bg-emerald-50 border-emerald-600 shadow-sm"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-slate-900 truncate">{item.guru.nama}</span>
                    {item.hasil && (
                      <span className="px-2 py-0.5 rounded-lg bg-blue-700 text-white text-xs font-extrabold shrink-0">
                        {Math.round(item.hasil.skorTotal)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 truncate">
                    {item.guru.mapel} • {item.instrumen.judul}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}>
                      {badge.label}
                    </span>
                    {item.perangkatTerbaru && (
                      <span className="text-xs text-slate-600 font-semibold">
                        Perangkat: {item.perangkatTerbaru.statusVerifikasi}
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Workspace Penilaian Kanan */}
        <section className="lg:col-span-8 space-y-5">
          {!selected ? (
            <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
              Pilih salah satu guru di panel kiri untuk memulai observasi atau pengesahan.
            </div>
          ) : (
            <>
              <WorkflowStepper
                status={selected.status}
                disahkan={selected.hasil?.disahkan}
                hasRtl={Boolean(selected.hasil?.rtlRekomendasi)}
              />

              {notif && (
                <div
                  role={notif.type === "err" ? "alert" : "status"}
                  className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
                    notif.type === "ok"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {notif.type === "ok" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>{notif.text}</span>
                </div>
              )}

              {isLocked && selected.hasil && (
                <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <Lock className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs text-emerald-950">
                      <p className="font-extrabold text-sm">
                        Laporan Disahkan Permanen (Immutable) — {selected.hasil.nomorRegistrasi}
                      </p>
                      <p className="mt-0.5">
                        Disahkan oleh {selected.hasil.disahkanOleh || "Kepala Sekolah"} • Skor Tervalidasi:{" "}
                        <strong>{Math.round(selected.hasil.skorTotal)} ({selected.hasil.predikat})</strong>. Skor terkunci dan hanya dapat dibuka kuncinya oleh Admin IT dengan alasan darurat.
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <a
                      href={`/api/export/${selected.hasil.id}?format=pdf`}
                      className="px-3 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1"
                    >
                      <FileDown className="w-3.5 h-3.5" aria-hidden="true" />
                      PDF
                    </a>
                    <Link
                      href="/kepsek/pengesahan"
                      className="px-3 py-1.5 rounded-xl bg-white border border-emerald-400 text-emerald-900 text-xs font-bold"
                    >
                      Atur RTL
                    </Link>
                  </div>
                </div>
              )}

              {/* Verifikasi Penugasan Cepat (Pra-Observasi) */}
              {!isLocked && (selected.status === "menunggu_verifikasi" || selected.status === "perlu_revisi") && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
                  <div className="font-bold text-sm text-amber-950">
                    Verifikasi Ajuan Evaluasi Diri — {selected.guru.nama}
                  </div>
                  <textarea
                    rows={2}
                    aria-label="Catatan verifikasi penugasan"
                    value={verifNote}
                    onChange={(e) => setVerifNote(e.target.value)}
                    placeholder="Catatan verifikasi atau instruksi revisi jika dikembalikan..."
                    className="w-full p-2.5 rounded-xl border border-amber-300 bg-white text-xs"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleVerifikasiPenugasan("dalam_penilaian")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Setujui Masuk Penilaian Observasi
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleVerifikasiPenugasan("perlu_revisi")}
                      className="px-3.5 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      Kembalikan (Perlu Revisi)
                    </button>
                  </div>
                </div>
              )}

              {/* Kalkulator Live Bobot & AI Draft Trigger */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-display font-bold text-base text-slate-900">
                      {selected.guru.nama} • {selected.guru.mapel}
                    </h3>
                    <p className="text-xs text-slate-600">
                      {selected.instrumen.judul} (v{selected.instrumen.versi})
                      {selected.topikPembelajaran ? ` • Topik: ${selected.topikPembelajaran}` : ""}
                      {selected.kelasFase ? ` • ${selected.kelasFase}` : ""}
                    </p>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-slate-900 text-white text-right shrink-0">
                    <div className="text-xs text-slate-300">Skor Berbobot Live</div>
                    <div className="font-display font-extrabold text-xl">
                      {liveCalc.total} <span className="text-xs text-emerald-400">({getPredikat(liveCalc.total)})</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {liveCalc.aspekList.map((a) => (
                    <div key={a.aspek} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                      <div className="font-bold text-slate-800 truncate" title={a.aspek}>
                        {a.aspek}
                      </div>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-slate-600">Bobot {a.weight}%</span>
                        <span className="font-extrabold text-blue-700">{a.skor}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {!isLocked && (
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span className="text-xs text-slate-600">
                      Opsional: minta Asisten AI menyusun draf narasi kekuatan &amp; rekomendasi dari rubrik ini.
                    </span>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={handleRunAI}
                      className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                    >
                      {busyAction === "ai" ? (
                        <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      Susun Draf Analisis AI Co-Evaluator
                    </button>
                  </div>
                )}
              </div>

              {/* Rubrik Per Aspek & Indikator */}
              <div className="space-y-4">
                {Array.from(groupedQuestions.entries()).map(([aspek, qs]) => (
                  <div key={aspek} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h4 className="font-display font-bold text-sm text-slate-900">{aspek}</h4>
                      <span className="text-xs font-bold text-emerald-700">
                        Bobot {bobotAspek[aspek] ?? 25}%
                      </span>
                    </div>

                    <div className="space-y-3">
                      {qs.map((q, idx) => {
                        const ans = jMap.get(q.id);
                        const obs = observasi[q.id] || { skorKepsek: 3, catatanKepsek: "" };
                        return (
                          <div key={q.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5 text-xs">
                            <p className="font-bold text-slate-900">
                              {idx + 1}. {q.teks}
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                              <div className="p-2.5 rounded-lg bg-white border border-slate-200 space-y-1">
                                <div className="font-bold text-slate-700">
                                  Evaluasi Diri Guru:{" "}
                                  <span className="text-blue-700">{ans?.nilai || "Belum diisi"}</span>
                                </div>
                                {ans?.catatan && <p className="text-slate-600">{ans.catatan}</p>}
                                {ans?.buktiUrl && (
                                  <a
                                    href={ans.buktiUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                                  >
                                    Lihat Bukti Guru
                                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                  </a>
                                )}
                              </div>

                              <div className="p-2.5 rounded-lg bg-white border border-emerald-200 space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="font-bold text-emerald-900">Skor Observasi Kepsek (1–4)</span>
                                  <div role="group" aria-label={`Skor observasi indikator ${q.urutan}`} className="flex gap-1">
                                    {[1, 2, 3, 4].map((val) => (
                                      <button
                                        key={val}
                                        type="button"
                                        disabled={isLocked}
                                        aria-pressed={obs.skorKepsek === val}
                                        onClick={() =>
                                          setObservasi((prev) => ({
                                            ...prev,
                                            [q.id]: { ...obs, skorKepsek: val },
                                          }))
                                        }
                                        className={`w-7 h-7 rounded-lg font-extrabold transition ${
                                          obs.skorKepsek === val
                                            ? "bg-emerald-700 text-white"
                                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        } disabled:opacity-60`}
                                      >
                                        {val}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <input
                                  type="text"
                                  disabled={isLocked}
                                  aria-label={`Catatan observasi indikator ${q.urutan}`}
                                  value={obs.catatanKepsek}
                                  onChange={(e) =>
                                    setObservasi((prev) => ({
                                      ...prev,
                                      [q.id]: { ...obs, catatanKepsek: e.target.value },
                                    }))
                                  }
                                  placeholder="Catatan temuan observasi kelas (opsional)..."
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs disabled:bg-slate-100"
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Narasi Laporan & Pengesahan */}
              <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
                <h4 className="font-display font-bold text-base text-slate-900">
                  Ringkasan Temuan &amp; Keputusan Kepala Sekolah
                </h4>

                <div className="space-y-3 text-xs">
                  <div>
                    <label htmlFor="kepsek-kesimpulan" className="block font-bold text-slate-800 mb-1">
                      Kesimpulan Substantif Rapor
                    </label>
                    <textarea
                      id="kepsek-kesimpulan"
                      rows={3}
                      disabled={isLocked}
                      value={kesimpulanBaru}
                      onChange={(e) => setKesimpulanBaru(e.target.value)}
                      placeholder="Ringkasan capaian supervisi akademik..."
                      className="w-full p-3 rounded-xl border border-slate-400 text-xs sm:text-sm disabled:bg-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="kepsek-kekuatan" className="block font-bold text-slate-800 mb-1">
                        Poin Kekuatan (1 poin per baris)
                      </label>
                      <textarea
                        id="kepsek-kekuatan"
                        rows={3}
                        disabled={isLocked}
                        value={kekuatanText}
                        onChange={(e) => setKekuatanText(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-400 text-xs disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label htmlFor="kepsek-saran" className="block font-bold text-slate-800 mb-1">
                        Rekomendasi Penguatan (1 poin per baris)
                      </label>
                      <textarea
                        id="kepsek-saran"
                        rows={3}
                        disabled={isLocked}
                        value={saranText}
                        onChange={(e) => setSaranText(e.target.value)}
                        className="w-full p-3 rounded-xl border border-slate-400 text-xs disabled:bg-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="kepsek-catatan-resmi" className="block font-bold text-slate-800 mb-1">
                      Catatan Resmi Kepala Sekolah (Ditampilkan di Berita Acara)
                    </label>
                    <textarea
                      id="kepsek-catatan-resmi"
                      rows={2}
                      disabled={isLocked}
                      value={catatanAdmin}
                      onChange={(e) => setCatatanAdmin(e.target.value)}
                      placeholder="Catatan langsung dari Kepala Sekolah setelah observasi kelas..."
                      className="w-full p-3 rounded-xl border border-slate-400 text-xs sm:text-sm disabled:bg-slate-100"
                    />
                  </div>
                </div>

                {!isLocked && (
                  <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => handleSaveOrEndorse("simpan_penilaian")}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Save className="w-4 h-4" aria-hidden="true" />
                      Simpan Draf Penilaian
                    </button>
                    <button
                      type="button"
                      disabled={busyAction !== null}
                      onClick={() => setConfirmEndorse(true)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      Sahkan &amp; Kunci Permanen (Immutable)
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmEndorse}
        onCancel={() => setConfirmEndorse(false)}
        onConfirm={() => handleSaveOrEndorse("sahkan_laporan")}
        title="Sahkan & Kunci Laporan Supervisi Permanen?"
        message={
          selected
            ? `Laporan supervisi untuk ${selected.guru.nama} akan diterbitkan Nomor Registrasi resmi dan DIKUNCI (Immutable). Perubahan setelah pengesahan hanya dapat dibuka kembali oleh Admin IT melalui prosedur darurat.`
            : ""
        }
        confirmLabel={busyAction === "sahkan_laporan" ? "Mengesahkan..." : "Ya, Sahkan Permanen"}
      />
    </div>
  );
}
