"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  PenLine,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Target,
  Award,
  ArrowRight,
  Lock,
} from "lucide-react";
import { FormValidationSync } from "@/components/FormValidationSync";

interface PenugasanSummary {
  id: string;
  status: string;
  topikPembelajaran?: string | null;
  kelasFase?: string | null;
  tanggalObservasi?: string | null;
  instrumen: { judul: string; versi: number };
  hasil?: {
    id: string;
    skorTotal: number;
    predikat: string;
    kesimpulan: string;
    disahkan: boolean;
    rtlRekomendasi?: string | null;
    rtlTarget?: string | null;
    rtlTenggat?: string | null;
    rtlProgres?: string | null;
  } | null;
}

export default function GuruRefleksiPage() {
  const [penugasanList, setPenugasanList] = useState<PenugasanSummary[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [kesimpulan, setKesimpulan] = useState("");
  const [rtlRekomendasi, setRtlRekomendasi] = useState("");
  const [rtlTarget, setRtlTarget] = useState("");
  const [rtlProgres, setRtlProgres] = useState("");
  const [skorTotal, setSkorTotal] = useState<number | null>(null);
  const [predikat, setPredikat] = useState("");
  const [disahkan, setDisahkan] = useState(false);

  const [positif, setPositif] = useState("");
  const [kendala, setKendala] = useState("");
  const [aksi, setAksi] = useState("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const urlId = new URLSearchParams(window.location.search).get("penugasanId");
    fetch("/api/guru/dashboard")
      .then((r) => r.json())
      .then((d) => {
        const list: PenugasanSummary[] = (d.penugasan || []).filter(
          (p: PenugasanSummary) =>
            Boolean(p.hasil) || p.status === "selesai" || p.status === "tindak_lanjut"
        );
        setPenugasanList(list);
        const match =
          (urlId && list.find((p) => p.id === urlId)?.id) || list[0]?.id || "";
        setSelectedId(match);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingDetail(true);
    setErrorMsg("");
    setSuccessMsg("");
    fetch(`/api/guru/penugasan/${selectedId}`)
      .then((r) => r.json())
      .then((d) => {
        const h = d.penugasan?.hasil;
        if (h) {
          setKesimpulan(h.kesimpulan || "");
          setRtlRekomendasi(h.rtlRekomendasi || "");
          setRtlTarget(h.rtlTarget || "");
          setRtlProgres(h.rtlProgres || "Belum Dimulai");
          setSkorTotal(h.skorTotal ?? null);
          setPredikat(h.predikat || "");
          setDisahkan(Boolean(h.disahkan));
          setPositif(h.refleksiPositif || "");
          setKendala(h.refleksiKendala || "");
          setAksi(h.refleksiAksi || "");
          setUpdatedAt(h.refleksiUpdatedAt || null);
        } else {
          setKesimpulan("");
          setRtlRekomendasi("");
          setRtlTarget("");
          setRtlProgres("");
          setSkorTotal(null);
          setPredikat("");
          setDisahkan(false);
          setPositif("");
          setKendala("");
          setAksi("");
          setUpdatedAt(null);
        }
      })
      .finally(() => setLoadingDetail(false));
  }, [selectedId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const res = await fetch(`/api/guru/penugasan/${selectedId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "simpan_refleksi",
          refleksiPositif: positif,
          refleksiKendala: kendala,
          refleksiAksi: aksi,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal menyimpan refleksi pasca-observasi.");
      }
      setUpdatedAt(json.hasil?.refleksiUpdatedAt || new Date().toISOString());
      setSuccessMsg(json.message || "Refleksi pasca-observasi berhasil disimpan.");
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-live="polite">
        <span className="visually-hidden">Memuat halaman refleksi pasca-observasi...</span>
        <div className="h-28 rounded-2xl bg-white border border-slate-200 motion-safe:animate-pulse" />
        <div className="h-64 rounded-2xl bg-white border border-slate-200 motion-safe:animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-indigo-700 mb-1">
            <PenLine className="w-4 h-4" aria-hidden="true" />
            Tahap 5 • Pasca-Observasi Supervisi Klinis
          </div>
          <h1 className="font-display font-extrabold text-xl text-slate-900">
            Refleksi Pasca-Observasi &amp; Rencana Perbaikan Guru
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tuliskan refleksi praktik baik, tantangan pembelajaran, serta rencana aksi menindaklanjuti masukan dan RTL Kepala Sekolah.
          </p>
        </div>

        {selectedId && (
          <Link
            href={`/guru/hasil/${selectedId}`}
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1.5 shrink-0"
          >
            Lihat Rapor Lengkap
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {penugasanList.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
          <Award className="w-10 h-10 text-slate-400 mx-auto" aria-hidden="true" />
          <p className="font-bold text-slate-800 text-sm">
            Belum ada hasil observasi Kepala Sekolah untuk direfleksikan.
          </p>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Refleksi pasca-observasi dapat diisi setelah Kepala Sekolah menerbitkan evaluasi atau mengesahkan rapor supervisi Anda.
          </p>
          <div className="pt-2">
            <Link
              href="/guru/isi"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-bold"
            >
              Buka Instrumen Evaluasi Diri
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label
              htmlFor="select-penugasan-refleksi"
              className="text-xs font-bold text-slate-800 shrink-0"
            >
              Pilih Periode / Instrumen Supervisi:
            </label>
            <select
              id="select-penugasan-refleksi"
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full sm:w-auto flex-1 px-3.5 py-2 rounded-xl border border-slate-400 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-900"
            >
              {penugasanList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.instrumen.judul} (Versi {p.instrumen.versi})
                  {p.topikPembelajaran ? ` — ${p.topikPembelajaran}` : ""}
                </option>
              ))}
            </select>
          </div>

          {loadingDetail ? (
            <div className="p-8 text-center rounded-2xl bg-white border border-slate-200" role="status">
              <Loader2 className="w-6 h-6 motion-safe:animate-spin text-blue-700 mx-auto" aria-hidden="true" />
              <p className="text-xs font-bold text-slate-600 mt-2">Memuat catatan Kepala Sekolah...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              <section className="rounded-2xl bg-slate-50 border border-slate-200 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-sm text-slate-900">
                    Umpan Balik &amp; RTL Kepala Sekolah
                  </h2>
                  {disahkan && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                      <Lock className="w-3 h-3" aria-hidden="true" />
                      Disahkan
                    </span>
                  )}
                </div>

                {skorTotal !== null && (
                  <div className="p-3.5 rounded-xl bg-blue-700 text-white flex items-center justify-between">
                    <div>
                      <div className="text-xs text-blue-100 font-semibold">Nilai Observasi</div>
                      <div className="text-sm font-bold">{predikat}</div>
                    </div>
                    <div className="font-display font-extrabold text-2xl">
                      {Math.round(skorTotal)}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-bold text-slate-700 uppercase mb-1">
                    Kesimpulan Supervisor
                  </h3>
                  <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                    {kesimpulan || "Belum ada catatan kesimpulan."}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900">
                    <Target className="w-4 h-4 text-indigo-700 shrink-0" aria-hidden="true" />
                    Rencana Tindak Lanjut (RTL)
                  </div>
                  <p className="text-xs text-indigo-950 leading-relaxed">
                    {rtlRekomendasi || "Kepala Sekolah belum menetapkan instruksi RTL khusus."}
                  </p>
                  {rtlTarget && (
                    <p className="text-xs text-indigo-800">
                      <strong>Target:</strong> {rtlTarget}
                    </p>
                  )}
                  <p className="text-xs text-indigo-800">
                    <strong>Status Progres:</strong> {rtlProgres || "Belum Dimulai"}
                  </p>
                </div>
              </section>

              <section className="lg:col-span-2 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
                <form onSubmit={handleSave} className="space-y-4">
                  <FormValidationSync />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display font-bold text-base text-slate-900">
                      Jurnal Refleksi Mandiri Guru
                    </h2>
                    {updatedAt && (
                      <span className="text-xs text-slate-600">
                        Diperbarui:{" "}
                        {new Date(updatedAt).toLocaleString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    )}
                  </div>

                  {errorMsg && (
                    <div
                      role="alert"
                      className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-start gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  {successMsg && (
                    <div
                      role="status"
                      className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{successMsg}</span>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="refleksi-positif"
                      className="block text-xs font-bold text-slate-800 mb-1"
                    >
                      1. Hal Positif &amp; Praktik Baik yang Sudah Berhasil (Wajib)
                    </label>
                    <textarea
                      id="refleksi-positif"
                      required
                      minLength={10}
                      rows={3}
                      value={positif}
                      onChange={(e) => setPositif(e.target.value)}
                      placeholder="Contoh: Siswa sangat antusias berdiskusi dalam kelompok heterogen dan asesmen formatif digital berjalan tepat waktu..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="refleksi-kendala"
                      className="block text-xs font-bold text-slate-800 mb-1"
                    >
                      2. Kendala atau Aspek yang Perlu Ditingkatkan (Wajib)
                    </label>
                    <textarea
                      id="refleksi-kendala"
                      required
                      minLength={10}
                      rows={3}
                      value={kendala}
                      onChange={(e) => setKendala(e.target.value)}
                      placeholder="Contoh: Manajemen waktu di kegiatan penutup sempat terburu-buru sehingga refleksi tertulis siswa belum menyeluruh..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="refleksi-aksi"
                      className="block text-xs font-bold text-slate-800 mb-1"
                    >
                      3. Rencana Aksi Perbaikan &amp; Pengembangan Kompetensi (Wajib)
                    </label>
                    <textarea
                      id="refleksi-aksi"
                      required
                      minLength={10}
                      rows={3}
                      value={aksi}
                      onChange={(e) => setAksi(e.target.value)}
                      placeholder="Contoh: Menyiapkan timer presentasi kelompok dan menyusun LKPD berdiferensiasi 3 level untuk pertemuan berikutnya..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600"
                    />
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2.5 rounded-xl bg-indigo-700 hover:bg-indigo-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm disabled:opacity-60"
                    >
                      {saving ? (
                        <Loader2 className="w-4 h-4 motion-safe:animate-spin" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      )}
                      Simpan Refleksi Pasca-Observasi
                    </button>
                  </div>
                </form>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
