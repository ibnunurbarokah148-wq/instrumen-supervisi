"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpenCheck,
  Search,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Loader2,
  X,
  AlertCircle,
} from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";

interface PerangkatItem {
  id: string;
  guruId: string;
  judulPembelajaran: string;
  mataPelajaran: string;
  kelasFase: string;
  semester: string;
  tanggalPelaksanaan: string;
  modulAjarJudul: string;
  modulAjarTujuan: string;
  modulAjarUrl: string;
  modulAjarFileNama: string;
  modulAjarStatus: boolean;
  lkpdJudul: string;
  lkpdDeskripsi: string;
  lkpdUrl: string;
  lkpdFileNama: string;
  lkpdStatus: boolean;
  asesmenJenis: string;
  asesmenKriteria: string;
  asesmenUrl: string;
  asesmenFileNama: string;
  asesmenStatus: boolean;
  fotoBuktiJSON: string;
  fotoBuktiCatatan: string;
  fotoBuktiStatus: boolean;
  mediaJenis: string;
  mediaPlatform: string;
  mediaUrl: string;
  mediaDeskripsi: string;
  mediaStatus: boolean;
  refleksiKeberhasilan: string;
  refleksiKendala: string;
  refleksiTindakLanjut: string;
  refleksiStatus: boolean;
  statusVerifikasi: string;
  catatanSupervisor?: string | null;
  diverifikasiOleh?: string | null;
  diverifikasiPada?: string | null;
  updatedAt: string;
  guru: {
    id: string;
    nama: string;
    email: string;
    nip: string;
    mapel: string;
  };
}

function getPerangkatBadge(status: string) {
  if (status === "lengkap") {
    return { label: "Lengkap & Disetujui", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  }
  if (status === "revisi" || status === "perlu_revisi") {
    return { label: "Perlu Revisi Guru", cls: "bg-rose-100 text-rose-800 border-rose-200" };
  }
  return { label: "Menunggu Verifikasi", cls: "bg-amber-100 text-amber-800 border-amber-200" };
}

function countCompleted(p: PerangkatItem): number {
  return [
    p.modulAjarStatus,
    p.lkpdStatus,
    p.asesmenStatus,
    p.fotoBuktiStatus,
    p.mediaStatus,
    p.refleksiStatus,
  ].filter(Boolean).length;
}

export default function KepsekVerifikasiPage() {
  const [list, setList] = useState<PerangkatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("semua");
  const [search, setSearch] = useState("");

  const [selected, setSelected] = useState<PerangkatItem | null>(null);
  const [catatan, setCatatan] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [modalErr, setModalErr] = useState("");
  const [notif, setNotif] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = async () => {
    try {
      const res = await fetch("/api/kepsek/perangkat");
      const d = await res.json();
      setList(d.perangkat || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openInspect = (item: PerangkatItem) => {
    setSelected(item);
    setCatatan(item.catatanSupervisor || "");
    setModalErr("");
  };

  const handleVerify = async (statusVerifikasi: "lengkap" | "revisi") => {
    if (!selected) return;
    if (statusVerifikasi === "revisi" && !catatan.trim()) {
      setModalErr("Catatan alasan perbaikan wajib diisi sebelum mengembalikan berkas kepada guru.");
      return;
    }
    setSubmitting(true);
    setModalErr("");
    setNotif(null);
    try {
      const res = await fetch("/api/kepsek/perangkat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verifikasi",
          id: selected.id,
          statusVerifikasi,
          catatanSupervisor: catatan.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal memverifikasi perangkat.");
      setSelected(null);
      setNotif({ type: "ok", text: json.message || "Status verifikasi berhasil diperbarui." });
      await loadData();
    } catch (err: unknown) {
      setModalErr(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = list.filter((item) => {
    const matchTab =
      filter === "semua" ||
      (filter === "revisi"
        ? item.statusVerifikasi === "revisi" || item.statusVerifikasi === "perlu_revisi"
        : item.statusVerifikasi === filter);
    const q = search.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.guru.nama.toLowerCase().includes(q) ||
      item.judulPembelajaran.toLowerCase().includes(q) ||
      item.mataPelajaran.toLowerCase().includes(q);
    return matchTab && matchQuery;
  });

  let fotoItems: Array<{ judul?: string; url?: string; keterangan?: string }> = [];
  if (selected) {
    try {
      const parsed = JSON.parse(selected.fotoBuktiJSON || "[]");
      if (Array.isArray(parsed)) fotoItems = parsed;
    } catch {
      fotoItems = [];
    }
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
          <BookOpenCheck className="w-4 h-4" aria-hidden="true" />
          Pra-Observasi • Telaah 6 Perangkat Pembelajaran
        </div>
        <h2 className="font-display font-extrabold text-xl text-slate-900">
          Verifikasi Perangkat Pembelajaran Guru
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Periksa kelengkapan 6 komponen perangkat ajar (Modul Ajar/RPP, LKPD, Asesmen, Bukti Pelaksanaan, Media, dan Refleksi Awal) sebelum guru memasuki tahap observasi kelas.
        </p>
      </div>

      {notif && (
        <div
          role={notif.type === "err" ? "alert" : "status"}
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            notif.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{notif.text}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="group" aria-label="Filter status verifikasi perangkat" className="flex flex-wrap gap-1.5">
          {[
            { key: "semua", label: "Semua" },
            { key: "menunggu", label: "Menunggu" },
            { key: "lengkap", label: "Lengkap" },
            { key: "revisi", label: "Perlu Revisi" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                filter === tab.key
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <search className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari perangkat ajar guru"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari guru atau judul modul..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </search>
      </div>

      {loading ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-slate-200" role="status">
          <Loader2 className="w-6 h-6 motion-safe:animate-spin text-emerald-700 mx-auto" aria-hidden="true" />
          <p className="text-xs font-bold text-slate-600 mt-2">Memuat berkas perangkat ajar...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white border border-slate-200 text-sm text-slate-600">
          Tidak ada berkas perangkat pembelajaran sesuai filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((p) => {
            const badge = getPerangkatBadge(p.statusVerifikasi);
            const done = countCompleted(p);
            return (
              <article key={p.id} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}>
                      {badge.label}
                    </span>
                    <span className="text-xs font-bold text-slate-700">{done}/6 Komponen Terisi</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-slate-900">
                    {p.judulPembelajaran}
                  </h3>
                  <p className="text-xs text-slate-600">
                    <strong>{p.guru.nama}</strong> • {p.mataPelajaran} • {p.kelasFase} ({p.semester})
                  </p>
                  {p.catatanSupervisor && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                      <strong>Catatan Kepala Sekolah:</strong> {p.catatanSupervisor}
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-600">
                    Diperbarui: {new Date(p.updatedAt).toLocaleDateString("id-ID")}
                  </span>
                  <button
                    type="button"
                    onClick={() => openInspect(p)}
                    className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                  >
                    Telaah &amp; Verifikasi
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        titleId="modal-verif-perangkat-title"
        className="max-w-3xl p-0 overflow-hidden"
      >
        {selected && (
          <>
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white">
              <div>
                <h2 id="modal-verif-perangkat-title" className="font-bold text-sm">
                  Telaah 6 Perangkat Ajar — {selected.guru.nama}
                </h2>
                <p className="text-xs text-slate-300">
                  {selected.judulPembelajaran} • {selected.mataPelajaran} ({selected.kelasFase})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Tutup modal verifikasi"
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {modalErr && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{modalErr}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    1. Modul Ajar / RPP {selected.modulAjarStatus ? "✅" : "⚠️"}
                  </div>
                  <p><strong>Judul:</strong> {selected.modulAjarJudul || "-"}</p>
                  <p><strong>Tujuan:</strong> {selected.modulAjarTujuan || "-"}</p>
                  {selected.modulAjarUrl && (
                    <a
                      href={selected.modulAjarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                    >
                      Buka {selected.modulAjarFileNama || "Tautan Modul"}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    2. LKPD (Lembar Kerja Siswa) {selected.lkpdStatus ? "✅" : "⚠️"}
                  </div>
                  <p><strong>Judul:</strong> {selected.lkpdJudul || "-"}</p>
                  <p><strong>Deskripsi:</strong> {selected.lkpdDeskripsi || "-"}</p>
                  {selected.lkpdUrl && (
                    <a
                      href={selected.lkpdUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                    >
                      Buka {selected.lkpdFileNama || "Tautan LKPD"}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    3. Instrumen / Rubrik Asesmen {selected.asesmenStatus ? "✅" : "⚠️"}
                  </div>
                  <p><strong>Jenis:</strong> {selected.asesmenJenis || "-"}</p>
                  <p><strong>Kriteria:</strong> {selected.asesmenKriteria || "-"}</p>
                  {selected.asesmenUrl && (
                    <a
                      href={selected.asesmenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                    >
                      Buka {selected.asesmenFileNama || "Tautan Asesmen"}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    4. Bukti Pelaksanaan Kelas {selected.fotoBuktiStatus ? "✅" : "⚠️"}
                  </div>
                  <p>{selected.fotoBuktiCatatan || "Tidak ada catatan tambahan."}</p>
                  {fotoItems.map((f, i) => (
                    <div key={i}>
                      {f.url ? (
                        <a
                          href={f.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                        >
                          {f.judul || `Bukti ${i + 1}`}
                          <ExternalLink className="w-3 h-3" aria-hidden="true" />
                        </a>
                      ) : (
                        <span>{f.judul}</span>
                      )}
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    5. Media Pembelajaran {selected.mediaStatus ? "✅" : "⚠️"}
                  </div>
                  <p><strong>Jenis &amp; Platform:</strong> {selected.mediaJenis || "-"} ({selected.mediaPlatform || "-"})</p>
                  <p>{selected.mediaDeskripsi || "-"}</p>
                  {selected.mediaUrl && (
                    <a
                      href={selected.mediaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-700 font-bold hover:underline"
                    >
                      Buka Tautan Media
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="font-bold text-slate-900">
                    6. Catatan Refleksi Guru {selected.refleksiStatus ? "✅" : "⚠️"}
                  </div>
                  <p><strong>Keberhasilan:</strong> {selected.refleksiKeberhasilan || "-"}</p>
                  <p><strong>Kendala:</strong> {selected.refleksiKendala || "-"}</p>
                  <p><strong>Rencana:</strong> {selected.refleksiTindakLanjut || "-"}</p>
                </div>
              </div>

              <div>
                <label htmlFor="kepsek-verif-note" className="block text-xs font-bold text-slate-800 mb-1">
                  Catatan Kepala Sekolah (Wajib diisi jika meminta revisi)
                </label>
                <textarea
                  id="kepsek-verif-note"
                  rows={3}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Berikan umpan balik kelengkapan perangkat atau instruksi perbaikan..."
                  className="w-full p-3 rounded-xl border border-slate-400 text-xs sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerify("revisi")}
                  className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                  Kembalikan (Perlu Revisi)
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleVerify("lengkap")}
                  className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Setujui Lengkap &amp; Lanjut Penilaian
                </button>
              </div>
            </div>
          </>
        )}
      </ModalDialog>
    </div>
  );
}
