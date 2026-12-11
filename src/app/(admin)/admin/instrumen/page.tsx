"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Sparkles,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  Eye,
  Save,
  FileEdit,
  GripVertical,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface QuestionItem {
  id?: string;
  teks: string;
  tipe: "skala" | "pilihan_ganda" | "ya_tidak" | "isian_singkat" | "esai";
  aspek: string;
  bobot: number;
  urutan: number;
  wajib: boolean;
  opsi: string[];
}

interface InstrumenItem {
  id: string;
  judul: string;
  deskripsi: string;
  versi: number;
  status: "aktif" | "draft" | "arsip";
  pertanyaan: {
    id: string;
    teks: string;
    tipe: "skala" | "pilihan_ganda" | "ya_tidak" | "isian_singkat" | "esai";
    aspek: string;
    bobot: number;
    urutan: number;
    wajib: boolean;
    opsiJSON: string;
  }[];
  _count?: { penugasan: number };
}

export default function AdminInstrumenPage() {
  const [list, setList] = useState<InstrumenItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | "new" | null>(null);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [status, setStatus] = useState<"aktif" | "draft" | "arsip">("aktif");
  const [questions, setQuestions] = useState<QuestionItem[]>([]);

  const [aiTopic, setAiTopic] = useState("");
  const [aiCount, setAiCount] = useState(5);
  const [generatingAi, setGeneratingAi] = useState(false);

  const [previewOpen, setPreviewOpen] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );

  const showToastMsg = (msg: string, type: "ok" | "err" = "ok") => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchInstrumen = async () => {
    const res = await fetch("/api/admin/instrumen");
    if (res.ok) {
      const data = await res.json();
      setList(data.instrumen || []);
      if (!selectedId && data.instrumen?.length > 0) {
        selectInstrumen(data.instrumen[0]);
      }
    }
  };

  useEffect(() => {
    fetchInstrumen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectInstrumen = (item: InstrumenItem) => {
    setSelectedId(item.id);
    setJudul(item.judul);
    setDeskripsi(item.deskripsi);
    setStatus(item.status);
    setQuestions(
      item.pertanyaan.map((p, idx) => {
        let opsi: string[] = [];
        try {
          opsi = JSON.parse(p.opsiJSON || "[]");
        } catch {
          opsi = [];
        }
        return {
          id: p.id,
          teks: p.teks,
          tipe: p.tipe,
          aspek: p.aspek,
          bobot: p.bobot,
          urutan: idx + 1,
          wajib: p.wajib,
          opsi,
        };
      })
    );
  };

  const handleStartNew = () => {
    setSelectedId("new");
    setJudul("Instrumen Supervisi Akademik Berbasis TI (Kurikulum Merdeka)");
    setDeskripsi(
      "Observasi pembelajaran di kelas yang mencakup 4 aspek: Pembukaan Pembelajaran, Kegiatan Inti, Asesmen dan Penutup, serta Pemanfaatan Teknologi Informasi."
    );
    setStatus("aktif");
    setQuestions([
      {
        teks: "Guru membuka pembelajaran dengan salam, doa, dan menyiapkan kondisi belajar peserta didik",
        tipe: "skala",
        aspek: "Pembukaan Pembelajaran",
        bobot: 1.0,
        urutan: 1,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
    ]);
  };

  const handleLoadTemplatePDF = () => {
    const template20: QuestionItem[] = [
      {
        teks: "Guru membuka pembelajaran dengan salam, doa, dan menyiapkan kondisi belajar peserta didik",
        tipe: "skala",
        aspek: "Pembukaan Pembelajaran",
        bobot: 1.0,
        urutan: 1,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru melakukan apersepsi atau pemantik yang mengaitkan materi dengan pengalaman peserta didik",
        tipe: "skala",
        aspek: "Pembukaan Pembelajaran",
        bobot: 1.0,
        urutan: 2,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menyampaikan tujuan pembelajaran dan alur kegiatan dengan jelas",
        tipe: "skala",
        aspek: "Pembukaan Pembelajaran",
        bobot: 1.0,
        urutan: 3,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Pembelajaran sesuai dengan modul ajar yang telah disusun",
        tipe: "skala",
        aspek: "Pembukaan Pembelajaran",
        bobot: 1.0,
        urutan: 4,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menguasai materi dan menjelaskannya secara runtut dan benar",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 5,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menerapkan pembelajaran berdiferensiasi (konten, proses, atau produk) sesuai kebutuhan peserta didik",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 6,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menggunakan model atau metode yang membuat peserta didik aktif (diskusi, kerja kelompok, pengamatan, proyek)",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 7,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menggunakan media atau sumber belajar yang relevan dan menarik",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 8,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru memberikan pertanyaan yang merangsang berpikir dan memberi kesempatan semua peserta didik menjawab",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 9,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru mengintegrasikan penguatan karakter Profil Pelajar Pancasila dalam kegiatan",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 10,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru mengelola kelas dengan baik (suasana kondusif, aturan kelas, pengelolaan waktu)",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 11,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Interaksi guru dan peserta didik positif, ramah, dan menghargai pendapat",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: 12,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru melakukan asesmen formatif selama pembelajaran (observasi, tanya jawab, tugas, kuis)",
        tipe: "skala",
        aspek: "Asesmen dan Penutup",
        bobot: 1.0,
        urutan: 13,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru memberikan umpan balik yang membangun kepada peserta didik",
        tipe: "skala",
        aspek: "Asesmen dan Penutup",
        bobot: 1.0,
        urutan: 14,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru bersama peserta didik menyimpulkan materi dan melakukan refleksi",
        tipe: "skala",
        aspek: "Asesmen dan Penutup",
        bobot: 1.0,
        urutan: 15,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menyampaikan tindak lanjut (tugas, pengayaan, atau rencana pertemuan berikutnya)",
        tipe: "skala",
        aspek: "Asesmen dan Penutup",
        bobot: 1.0,
        urutan: 16,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru memanfaatkan perangkat TIK (proyektor, laptop, HP, atau TV) untuk mendukung pembelajaran",
        tipe: "skala",
        aspek: "Pemanfaatan Teknologi Informasi",
        bobot: 1.0,
        urutan: 17,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru menggunakan sumber belajar digital (video, gambar, aplikasi, atau kuis daring) yang sesuai materi",
        tipe: "skala",
        aspek: "Pemanfaatan Teknologi Informasi",
        bobot: 1.0,
        urutan: 18,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru membimbing peserta didik memakai teknologi dengan aman dan bertanggung jawab",
        tipe: "skala",
        aspek: "Pemanfaatan Teknologi Informasi",
        bobot: 1.0,
        urutan: 19,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
      {
        teks: "Guru memanfaatkan platform digital (misalnya Google Classroom atau Platform Merdeka Mengajar) untuk pembelajaran atau pengembangan diri",
        tipe: "skala",
        aspek: "Pemanfaatan Teknologi Informasi",
        bobot: 1.0,
        urutan: 20,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
    ];
    setQuestions(template20);
    showToastMsg(
      "20 Butir Indikator Standar Kurikulum Merdeka (4 Aspek PDF) berhasil dimuat! Klik Simpan Instrumen untuk menerapkan."
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      {
        teks: "",
        tipe: "skala",
        aspek: "Kegiatan Inti",
        bobot: 1.0,
        urutan: prev.length + 1,
        wajib: true,
        opsi: ["1 - Kurang", "2 - Cukup", "3 - Baik", "4 - Sangat Baik"],
      },
    ]);
  };

  const duplicateQuestion = (idx: number) => {
    const target = questions[idx];
    const copy: QuestionItem = {
      ...target,
      id: undefined,
      teks: `${target.teks} (Salinan)`,
      opsi: [...target.opsi],
    };
    const next = [...questions];
    next.splice(idx + 1, 0, copy);
    setQuestions(next.map((q, i) => ({ ...q, urutan: i + 1 })));
  };

  const removeQuestion = (idx: number) => {
    setQuestions((prev) =>
      prev.filter((_, i) => i !== idx).map((q, i) => ({ ...q, urutan: i + 1 }))
    );
  };

  const moveQuestion = (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= questions.length) return;
    const next = [...questions];
    const temp = next[idx];
    next[idx] = next[targetIdx];
    next[targetIdx] = temp;
    setQuestions(next.map((q, i) => ({ ...q, urutan: i + 1 })));
  };

  const handleDrop = (targetIdx: number) => {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const next = [...questions];
    const [moved] = next.splice(dragIdx, 1);
    next.splice(targetIdx, 0, moved);
    setQuestions(next.map((q, i) => ({ ...q, urutan: i + 1 })));
    setDragIdx(null);
  };

  const handleGenerateWithAI = async () => {
    if (!aiTopic.trim()) {
      showToastMsg("Masukkan topik supervisi terlebih dahulu.", "err");
      return;
    }
    setGeneratingAi(true);
    try {
      const res = await fetch("/api/admin/instrumen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "generate_ai",
          topik: aiTopic,
          jumlah: aiCount,
        }),
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.questions)) {
        setQuestions((prev) => [
          ...prev,
          ...data.questions.map((q: QuestionItem, i: number) => ({
            ...q,
            urutan: prev.length + i + 1,
          })),
        ]);
        showToastMsg(
          `Asisten AI GO SUPERVISI berhasil menambahkan ${data.questions.length} pertanyaan untuk topik "${aiTopic}"!`
        );
      } else {
        showToastMsg(data.error || "Gagal membuat soal dengan AI.", "err");
      }
    } finally {
      setGeneratingAi(false);
    }
  };

  const handleSave = async () => {
    if (!judul.trim() || questions.length === 0) {
      showToastMsg("Judul dan minimal 1 pertanyaan wajib diisi.", "err");
      return;
    }
    setSaving(true);
    setToast(null);
    try {
      const isNew = selectedId === "new" || !selectedId;
      const url = isNew
        ? "/api/admin/instrumen"
        : `/api/admin/instrumen/${selectedId}`;
      const method = isNew ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          judul,
          deskripsi,
          status,
          pertanyaan: questions.map((q, i) => ({ ...q, urutan: i + 1 })),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToastMsg(data.message || "Instrumen berhasil disimpan!");
        await fetchInstrumen();
        if (data.instrumen) {
          selectInstrumen(data.instrumen);
        }
      } else {
        showToastMsg(data.error || "Gagal menyimpan instrumen.", "err");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/instrumen/${deleteId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setDeleteId(null);
        setSelectedId(null);
        showToastMsg("Instrumen berhasil dihapus.");
        await fetchInstrumen();
      } else {
        const data = await res.json().catch(() => ({}));
        showToastMsg(data.error || "Gagal menghapus instrumen.", "err");
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          role={toast.type === "err" ? "alert" : "status"}
          className={`p-4 rounded-2xl border text-sm font-bold flex items-center gap-2 ${
            toast.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2
              className="w-5 h-5 text-emerald-700 shrink-0"
              aria-hidden="true"
            />
          ) : (
            <AlertCircle
              className="w-5 h-5 text-rose-700 shrink-0"
              aria-hidden="true"
            />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Kolom Kiri: Daftar Instrumen */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-slate-900 text-base">
                Master Template Instrumen &amp; Versi
              </h2>
              <button
                type="button"
                onClick={handleStartNew}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sora-700 hover:bg-sora-800 text-white text-xs font-bold transition"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Baru
              </button>
            </div>

            <div className="space-y-2.5">
              {list.map((item) => {
                const isSelected = selectedId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => selectInstrumen(item)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition ${
                      isSelected
                        ? "bg-sora-50/90 border-sora-600 shadow-sm"
                        : "bg-slate-50/70 border-slate-300 hover:bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-extrabold uppercase ${
                          item.status === "aktif"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status} • v{item.versi}
                      </span>
                      <span className="text-xs text-slate-600 font-semibold">
                        {item.pertanyaan.length} soal
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-slate-900 line-clamp-1">
                      {item.judul}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                      {item.deskripsi}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Box Buat Pertanyaan dengan AI */}
          <div className="bg-gradient-to-br from-sora-50 via-white to-sakura-50 rounded-3xl border border-sora-200 p-5 shadow-pastel space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sakura-100 text-sakura-700 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Asisten Pembuat Soal AI
            </div>
            <h2 className="font-display font-bold text-slate-900 text-sm">
              Buat Pertanyaan dengan Asisten AI GO SUPERVISI
            </h2>
            <p className="text-xs text-slate-600">
              Masukkan topik supervisi, Asisten AI akan menyarankan butir indikator lengkap dengan aspek &amp; bobotnya.
            </p>
            <div>
              <label htmlFor="ai-topic-input" className="visually-hidden">
                Topik supervisi untuk generator AI
              </label>
              <input
                id="ai-topic-input"
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="Contoh: Pembelajaran Berdiferensiasi & AI"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 bg-white text-xs"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="ai-count-select" className="visually-hidden">
                Jumlah pertanyaan AI
              </label>
              <select
                id="ai-count-select"
                value={aiCount}
                onChange={(e) => setAiCount(Number(e.target.value))}
                className="px-3 py-2 rounded-xl border border-slate-400 bg-white text-xs font-semibold"
              >
                <option value={3}>3 Pertanyaan</option>
                <option value={5}>5 Pertanyaan</option>
                <option value={6}>6 Pertanyaan</option>
              </select>
              <button
                type="button"
                onClick={handleGenerateWithAI}
                disabled={generatingAi}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-sora-700 to-sakura-600 text-white text-xs font-bold shadow-sm hover:opacity-95 transition"
              >
                {generatingAi ? "Menyusun..." : "Sarankan Soal AI"}
              </button>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Editor Instrumen & Daftar Pertanyaan */}
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-sora-700" aria-hidden="true" />
                <h2 className="font-display font-bold text-lg text-slate-900">
                  {selectedId === "new"
                    ? "Buat Instrumen Baru"
                    : "Editor Instrumen & Pertanyaan"}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sora-300 bg-sora-50 text-sora-800 hover:bg-sora-100 text-xs font-bold transition"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Pratinjau Sisi Guru
                </button>
                {selectedId && selectedId !== "new" && (
                  <button
                    type="button"
                    onClick={() => setDeleteId(selectedId)}
                    aria-label={`Hapus instrumen ${judul}`}
                    className="p-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-sm transition"
                >
                  <Save className="w-3.5 h-3.5" aria-hidden="true" />
                  {saving ? "Menyimpan..." : "Simpan Instrumen"}
                </button>
              </div>
            </div>

            {/* Metadata Instrumen */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="md:col-span-3">
                <label
                  htmlFor="ins-judul-input"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Judul Instrumen Supervisi
                </label>
                <input
                  id="ins-judul-input"
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm font-semibold"
                />
              </div>
              <div>
                <label
                  htmlFor="ins-status-select"
                  className="block text-xs font-bold text-slate-700 mb-1"
                >
                  Status
                </label>
                <select
                  id="ins-status-select"
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value as "aktif" | "draft" | "arsip")
                  }
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-400 text-sm bg-white font-semibold"
                >
                  <option value="aktif">Aktif</option>
                  <option value="draft">Draft</option>
                  <option value="arsip">Arsip</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ins-deskripsi-input"
                className="block text-xs font-bold text-slate-700 mb-1"
              >
                Deskripsi &amp; Petunjuk Pengisian
              </label>
              <textarea
                id="ins-deskripsi-input"
                rows={2}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-400 text-xs"
              />
            </div>

            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-900 font-medium">
              <strong>Fitur Versi Otomatis (PRD 5.3):</strong> Apabila instrumen ini sudah pernah diisi oleh guru, menyimpan perubahan pertanyaan akan otomatis membuat <strong>Versi Baru (v+1)</strong> sehingga jawaban guru pada versi lama tetap utuh.
            </div>
          </div>

          {/* Daftar Pertanyaan */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display font-bold text-sm text-slate-900">
                Daftar Butir Pertanyaan ({questions.length} Soal)
              </h3>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadTemplatePDF}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-sakura-200 bg-sakura-50 hover:bg-sakura-100 text-sakura-700 text-xs font-bold shadow-sm transition"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Muat 20 Indikator Standar Kurikulum Merdeka (PDF)
                </button>
                <button
                  type="button"
                  onClick={addQuestion}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sora-700 hover:bg-sora-800 text-white text-xs font-bold shadow-sm transition"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Tambah Pertanyaan
                </button>
              </div>
            </div>

            {/* Ringkasan 4 Aspek Penilaian */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { label: "Pembukaan Pembelajaran", kode: "Aspek 1" },
                { label: "Kegiatan Inti", kode: "Aspek 2" },
                { label: "Asesmen dan Penutup", kode: "Aspek 3" },
                { label: "Pemanfaatan Teknologi Informasi", kode: "Aspek 4" },
              ].map((asp) => {
                const count = questions.filter((q) => q.aspek === asp.label).length;
                return (
                  <div
                    key={asp.label}
                    className="p-3 rounded-2xl bg-white border border-slate-200/90 shadow-sm flex flex-col justify-between"
                  >
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sora-700">
                      {asp.kode}
                    </span>
                    <p className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">
                      {asp.label}
                    </p>
                    <span className="text-xs text-slate-600 font-semibold mt-1">
                      {count} Butir Indikator
                    </span>
                  </div>
                );
              })}
            </div>

            {questions.map((q, idx) => (
              <div
                key={idx}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3 hover:border-sora-300 transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className="cursor-grab text-slate-500 hover:text-slate-700"
                    >
                      <GripVertical className="w-4 h-4" />
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                      #{idx + 1}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-lg bg-sora-50 border border-sora-200 text-xs font-bold text-sora-800">
                      Aspek: {q.aspek}
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Geser naik indikator nomor ${idx + 1}`}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveQuestion(idx, 1)}
                      disabled={idx === questions.length - 1}
                      aria-label={`Geser turun indikator nomor ${idx + 1}`}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => duplicateQuestion(idx)}
                      aria-label={`Duplikasi indikator nomor ${idx + 1}`}
                      className="p-1.5 rounded-lg text-sora-700 hover:bg-sora-50"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeQuestion(idx)}
                      aria-label={`Hapus indikator nomor ${idx + 1}`}
                      className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor={`q-teks-${idx}`} className="visually-hidden">
                    Teks indikator nomor {idx + 1}
                  </label>
                  <input
                    id={`q-teks-${idx}`}
                    type="text"
                    value={q.teks}
                    onChange={(e) => {
                      const next = [...questions];
                      next[idx].teks = e.target.value;
                      setQuestions(next);
                    }}
                    placeholder="Tulis teks pertanyaan instrumen supervisi..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-400 text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label
                      htmlFor={`q-tipe-${idx}`}
                      className="block text-xs font-bold text-slate-600 mb-1"
                    >
                      Tipe Jawaban
                    </label>
                    <select
                      id={`q-tipe-${idx}`}
                      value={q.tipe}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].tipe = e.target.value as QuestionItem["tipe"];
                        if (
                          next[idx].tipe === "pilihan_ganda" &&
                          next[idx].opsi.length === 0
                        ) {
                          next[idx].opsi = ["Opsi A", "Opsi B", "Opsi C"];
                        }
                        setQuestions(next);
                      }}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-400 text-xs bg-white font-semibold"
                    >
                      <option value="skala">Skala Penilaian (1-4 / 1-5)</option>
                      <option value="pilihan_ganda">Pilihan Ganda</option>
                      <option value="ya_tidak">Ya / Tidak</option>
                      <option value="isian_singkat">Isian Singkat</option>
                      <option value="esai">Esai Reflektif / Catatan</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`q-aspek-${idx}`}
                      className="block text-xs font-bold text-slate-600 mb-1"
                    >
                      Aspek Penilaian (Standar PDF)
                    </label>
                    <select
                      id={`q-aspek-${idx}`}
                      value={q.aspek}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].aspek = e.target.value;
                        setQuestions(next);
                      }}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-400 text-xs bg-white font-semibold"
                    >
                      <option value="Pembukaan Pembelajaran">
                        Aspek 1: Pembukaan Pembelajaran
                      </option>
                      <option value="Kegiatan Inti">
                        Aspek 2: Kegiatan Inti
                      </option>
                      <option value="Asesmen dan Penutup">
                        Aspek 3: Asesmen dan Penutup
                      </option>
                      <option value="Pemanfaatan Teknologi Informasi">
                        Aspek 4: Pemanfaatan Teknologi Informasi
                      </option>
                      {![
                        "Pembukaan Pembelajaran",
                        "Kegiatan Inti",
                        "Asesmen dan Penutup",
                        "Pemanfaatan Teknologi Informasi",
                      ].includes(q.aspek) && (
                        <option value={q.aspek}>{q.aspek}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor={`q-bobot-${idx}`}
                      className="block text-xs font-bold text-slate-600 mb-1"
                    >
                      Bobot Nilai
                    </label>
                    <input
                      id={`q-bobot-${idx}`}
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="5"
                      value={q.bobot}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].bobot = Number(e.target.value) || 1.0;
                        setQuestions(next);
                      }}
                      className="w-full px-2.5 py-2 rounded-xl border border-slate-400 text-xs"
                    />
                  </div>

                  <div className="flex items-end pb-1.5">
                    <label
                      htmlFor={`q-wajib-${idx}`}
                      className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer"
                    >
                      <input
                        id={`q-wajib-${idx}`}
                        type="checkbox"
                        checked={q.wajib}
                        onChange={(e) => {
                          const next = [...questions];
                          next[idx].wajib = e.target.checked;
                          setQuestions(next);
                        }}
                        className="rounded w-4 h-4"
                      />
                      Wajib Diisi
                    </label>
                  </div>
                </div>

                {q.tipe === "pilihan_ganda" && (
                  <div>
                    <label
                      htmlFor={`q-opsi-${idx}`}
                      className="block text-xs font-bold text-slate-600 mb-1"
                    >
                      Opsi Pilihan Ganda (Pisahkan dengan tanda titik koma `;`)
                    </label>
                    <input
                      id={`q-opsi-${idx}`}
                      type="text"
                      value={q.opsi.join("; ")}
                      onChange={(e) => {
                        const next = [...questions];
                        next[idx].opsi = e.target.value
                          .split(";")
                          .map((s) => s.trim())
                          .filter(Boolean);
                        setQuestions(next);
                      }}
                      placeholder="Opsi 1; Opsi 2; Opsi 3"
                      className="w-full px-3 py-2 rounded-xl border border-slate-400 text-xs"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Pratinjau Sisi Guru */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        titleId="modal-preview-instrumen-title"
        className="max-w-lg bg-transparent border-0 shadow-none overflow-visible"
      >
        <div className="bg-gradient-to-br from-sora-50 via-white to-sakura-50 rounded-3xl w-full max-h-[85dvh] overflow-y-auto p-6 shadow-2xl border border-sora-200">
          <div className="flex items-center justify-between border-b border-sora-100 pb-3 mb-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-sakura-700">
                Pratinjau Mobile-First Guru
              </span>
              <h2
                id="modal-preview-instrumen-title"
                className="font-display font-bold text-base text-slate-900"
              >
                {judul}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              aria-label="Tutup pratinjau sisi guru"
              className="p-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-3">
            {questions.map((q, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl p-4 border border-sora-100 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs text-sora-700 font-bold mb-1">
                  <span>
                    Soal #{i + 1} • Aspek {q.aspek}
                  </span>
                  <span>Bobot {q.bobot}x</span>
                </div>
                <p className="text-sm font-bold text-slate-800 mb-2">
                  {q.teks || "(Teks pertanyaan belum diisi)"}
                  {q.wajib && <span className="text-rose-600 ml-1">*</span>}
                </p>
                {q.tipe === "skala" && (
                  <div className="grid grid-cols-5 gap-1.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className="py-2 rounded-xl border border-sora-200 text-center text-xs font-bold text-sora-800 bg-sora-50/50"
                      >
                        {n}
                      </div>
                    ))}
                  </div>
                )}
                {q.tipe === "ya_tidak" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="py-2 rounded-xl border border-sora-200 text-center text-xs font-bold">
                      Ya
                    </div>
                    <div className="py-2 rounded-xl border border-slate-200 text-center text-xs font-bold">
                      Tidak
                    </div>
                  </div>
                )}
                {q.tipe === "pilihan_ganda" && (
                  <div className="space-y-1.5">
                    {q.opsi.map((o, idx) => (
                      <div
                        key={idx}
                        className="px-3 py-2 rounded-xl border border-slate-200 text-xs"
                      >
                        ○ {o}
                      </div>
                    ))}
                  </div>
                )}
                {(q.tipe === "isian_singkat" || q.tipe === "esai") && (
                  <div className="p-3 rounded-xl border border-dashed border-slate-400 text-xs text-slate-600">
                    Area jawaban teks guru ({q.tipe})...
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Instrumen Supervisi?"
        message="Instrumen ini beserta seluruh pertanyaannya akan dihapus permanen."
        confirmLabel="Ya, Hapus Instrumen"
        cancelLabel="Batal"
        destructive
        busy={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
