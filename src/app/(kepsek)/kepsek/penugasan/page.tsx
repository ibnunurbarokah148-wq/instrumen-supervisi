"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  Plus,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  Search,
  X,
} from "lucide-react";
import { getStatusBadgeInfo } from "@/components/WorkflowStepper";
import { ModalDialog } from "@/components/ModalDialog";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface GuruOption {
  id: string;
  nama: string;
  email: string;
  nip: string;
  mapel: string;
  nomorWA: string;
}

interface InstrumenOption {
  id: string;
  judul: string;
  versi: number;
  _count: { pertanyaan: number };
}

interface PenugasanRow {
  id: string;
  status: string;
  tenggat?: string | null;
  topikPembelajaran?: string | null;
  kelasFase?: string | null;
  tanggalObservasi?: string | null;
  dibuatOlehRole?: string | null;
  createdAt: string;
  guru: GuruOption;
  instrumen: InstrumenOption;
  _count: { jawaban: number };
  hasil?: {
    id: string;
    skorTotal: number;
    predikat: string;
    disahkan: boolean;
  } | null;
}

export default function KepsekPenugasanPage() {
  const [penugasan, setPenugasan] = useState<PenugasanRow[]>([]);
  const [instrumenAktif, setInstrumenAktif] = useState<InstrumenOption[]>([]);
  const [guruList, setGuruList] = useState<GuruOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("semua");

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [instrumenId, setInstrumenId] = useState("");
  const [selectedGuruIds, setSelectedGuruIds] = useState<string[]>([]);
  const [tenggat, setTenggat] = useState(() => {
    const d = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  });
  const [tanggalObservasi, setTanggalObservasi] = useState("");
  const [topikPembelajaran, setTopikPembelajaran] = useState("");
  const [kelasFase, setKelasFase] = useState("");
  const [kirimWA, setKirimWA] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<PenugasanRow | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notif, setNotif] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const loadData = async () => {
    try {
      const res = await fetch("/api/kepsek/penugasan");
      const d = await res.json();
      setPenugasan(d.penugasan || []);
      const insList: InstrumenOption[] = d.instrumenAktif || [];
      setInstrumenAktif(insList);
      if (insList.length > 0 && !instrumenId) {
        setInstrumenId(insList[0].id);
      }
      setGuruList(d.guruList || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleGuru = (id: string) => {
    setSelectedGuruIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotif(null);
    try {
      const res = await fetch("/api/kepsek/penugasan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instrumenId,
          guruIds: selectedGuruIds,
          tenggat,
          tanggalObservasi: tanggalObservasi || undefined,
          topikPembelajaran: topikPembelajaran || undefined,
          kelasFase: kelasFase || undefined,
          kirimNotifikasiWA: kirimWA,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal membuat penugasan.");
      setShowCreateModal(false);
      setSelectedGuruIds([]);
      setTopikPembelajaran("");
      setKelasFase("");
      setTanggalObservasi("");
      setNotif({ type: "ok", text: json.message || "Penugasan berhasil dijadwalkan." });
      await loadData();
    } catch (err: unknown) {
      setNotif({
        type: "err",
        text: err instanceof Error ? err.message : "Terjadi kesalahan.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setNotif(null);
    try {
      const res = await fetch(`/api/kepsek/penugasan?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menghapus penugasan.");
      setNotif({ type: "ok", text: "Penugasan supervisi berhasil dihapus." });
      setDeleteTarget(null);
      await loadData();
    } catch (err: unknown) {
      setNotif({
        type: "err",
        text: err instanceof Error ? err.message : "Gagal menghapus.",
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filtered = penugasan.filter((p) => {
    const matchStatus = statusFilter === "semua" || p.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchQuery =
      !q ||
      p.guru.nama.toLowerCase().includes(q) ||
      p.guru.mapel.toLowerCase().includes(q) ||
      p.instrumen.judul.toLowerCase().includes(q) ||
      (p.topikPembelajaran || "").toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
            <CalendarCheck2 className="w-4 h-4" aria-hidden="true" />
            Perencanaan &amp; Jadwal Supervisi Akademik
          </div>
          <h2 className="font-display font-extrabold text-xl text-slate-900">
            Penugasan Instrumen &amp; Jadwal Observasi Kelas
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Distribusikan instrumen aktif ke satu atau beberapa guru sekaligus serta tinjau ajuan jadwal supervisi mandiri dari guru.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          Buat Penugasan Baru
        </button>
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
          {notif.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          )}
          <span>{notif.text}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3">
        <search className="relative flex-1">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari guru, mata pelajaran, atau instrumen"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama guru, mapel, topik, atau instrumen..."
            className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
          />
        </search>
        <select
          aria-label="Filter status penugasan"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800"
        >
          <option value="semua">Semua Status</option>
          <option value="belum">Belum Dikerjakan</option>
          <option value="draft">Draf Evaluasi Diri</option>
          <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
          <option value="perlu_revisi">Perlu Revisi</option>
          <option value="dalam_penilaian">Dalam Penilaian</option>
          <option value="menunggu_pengesahan">Menunggu Pengesahan</option>
          <option value="selesai">Disahkan</option>
          <option value="tindak_lanjut">Tindak Lanjut</option>
        </select>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-600" role="status">
            <Loader2 className="w-6 h-6 motion-safe:animate-spin text-emerald-700 mx-auto mb-2" aria-hidden="true" />
            Memuat daftar penugasan...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-600">
            Tidak ada penugasan supervisi yang cocok dengan filter.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <caption className="visually-hidden">
              Daftar penugasan dan jadwal supervisi akademik sekolah
            </caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <th scope="col" className="p-3.5 font-bold">Guru</th>
                <th scope="col" className="p-3.5 font-bold">Instrumen &amp; Topik</th>
                <th scope="col" className="p-3.5 font-bold">Jadwal / Tenggat</th>
                <th scope="col" className="p-3.5 font-bold">Status</th>
                <th scope="col" className="p-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => {
                const badge = getStatusBadgeInfo(p.status, p.hasil?.disahkan);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/80">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{p.guru.nama}</div>
                      <div className="text-xs text-slate-600">
                        {p.guru.mapel} • NIP {p.guru.nip}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">{p.instrumen.judul}</div>
                      <div className="text-xs text-slate-600 flex flex-wrap gap-1.5 mt-0.5">
                        <span>Versi {p.instrumen.versi}</span>
                        {p.topikPembelajaran && <span>• {p.topikPembelajaran}</span>}
                        {p.kelasFase && <span>({p.kelasFase})</span>}
                        {p.dibuatOlehRole === "guru" && (
                          <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold">
                            Ajuan Guru
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-3.5 text-xs text-slate-700 whitespace-nowrap">
                      {p.tanggalObservasi && (
                        <div className="font-semibold text-emerald-800">
                          Obs: {p.tanggalObservasi}
                        </div>
                      )}
                      <div>
                        Tenggat:{" "}
                        {p.tenggat
                          ? new Date(p.tenggat).toLocaleDateString("id-ID")
                          : "-"}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold border ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/kepsek/penilaian?penugasanId=${p.id}`}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1"
                        >
                          Buka
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </Link>
                        {!p.hasil?.disahkan && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(p)}
                            aria-label={`Hapus penugasan ${p.guru.nama}`}
                            className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <ModalDialog
        open={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        titleId="modal-create-penugasan-title"
        className="max-w-xl p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 id="modal-create-penugasan-title" className="font-display font-bold text-lg text-slate-900">
            Buat Penugasan &amp; Jadwal Supervisi Baru
          </h2>
          <button
            type="button"
            onClick={() => setShowCreateModal(false)}
            aria-label="Tutup modal buat penugasan"
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="assign-instrumen" className="block text-xs font-bold text-slate-800 mb-1">
              Instrumen Supervisi Aktif (Master dari Admin IT)
            </label>
            <select
              id="assign-instrumen"
              required
              value={instrumenId}
              onChange={(e) => setInstrumenId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm bg-white"
            >
              {instrumenAktif.map((ins) => (
                <option key={ins.id} value={ins.id}>
                  {ins.judul} (Versi {ins.versi} • {ins._count.pertanyaan} indikator)
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-slate-800">
                Pilih Guru Sasaran ({selectedGuruIds.length} dipilih)
              </span>
              <button
                type="button"
                onClick={() =>
                  setSelectedGuruIds(
                    selectedGuruIds.length === guruList.length
                      ? []
                      : guruList.map((g) => g.id)
                  )
                }
                className="text-xs font-bold text-emerald-700 hover:underline"
              >
                {selectedGuruIds.length === guruList.length ? "Batal Semua" : "Pilih Semua Guru"}
              </button>
            </div>
            <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-300 p-2 space-y-1 bg-slate-50">
              {guruList.map((g) => (
                <label
                  key={g.id}
                  className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-white cursor-pointer text-xs"
                >
                  <input
                    type="checkbox"
                    checked={selectedGuruIds.includes(g.id)}
                    onChange={() => toggleGuru(g.id)}
                    className="rounded border-slate-400 text-emerald-700"
                  />
                  <span className="font-bold text-slate-900">{g.nama}</span>
                  <span className="text-slate-600">({g.mapel})</span>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="assign-tenggat" className="block text-xs font-bold text-slate-800 mb-1">
                Tenggat Evaluasi Diri (Wajib)
              </label>
              <input
                id="assign-tenggat"
                type="date"
                required
                value={tenggat}
                onChange={(e) => setTenggat(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
            <div>
              <label htmlFor="assign-obs-date" className="block text-xs font-bold text-slate-800 mb-1">
                Tanggal Observasi Kelas (Opsional)
              </label>
              <input
                id="assign-obs-date"
                type="date"
                value={tanggalObservasi}
                onChange={(e) => setTanggalObservasi(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="assign-topik" className="block text-xs font-bold text-slate-800 mb-1">
                Fokus Materi / Topik (Opsional)
              </label>
              <input
                id="assign-topik"
                type="text"
                value={topikPembelajaran}
                onChange={(e) => setTopikPembelajaran(e.target.value)}
                placeholder="Misal: Diferensiasi & Asesmen"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
            <div>
              <label htmlFor="assign-kelas" className="block text-xs font-bold text-slate-800 mb-1">
                Kelas / Fase (Opsional)
              </label>
              <input
                id="assign-kelas"
                type="text"
                value={kelasFase}
                onChange={(e) => setKelasFase(e.target.value)}
                placeholder="Misal: Fase E / X"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={kirimWA}
              onChange={(e) => setKirimWA(e.target.checked)}
              className="rounded border-slate-400 text-emerald-700"
            />
            <MessageSquare className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            Kirim notifikasi penugasan via Bot WhatsApp ke guru terpilih
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting || selectedGuruIds.length === 0}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />}
              Terbitkan Penugasan
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus Penugasan Supervisi?"
        message={
          deleteTarget
            ? `Penugasan "${deleteTarget.instrumen.judul}" untuk ${deleteTarget.guru.nama} akan dihapus permanen.`
            : ""
        }
        confirmLabel={deleting ? "Menghapus..." : "Ya, Hapus"}
        destructive
      />
    </div>
  );
}
