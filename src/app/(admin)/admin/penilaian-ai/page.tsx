"use client";

import React, { useEffect, useState } from "react";
import {
  Bot,
  Save,
  CheckCircle2,
  Sliders,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import {
  DEFAULT_RUBRIK_JSON,
  DEFAULT_SYSTEM_PROMPT,
} from "@/lib/settings";

interface PredikatItem {
  label: string;
  minSkor: number;
  deskripsi: string;
}

const DEFAULT_BOBOT_ASPEK: Record<string, number> = {
  "Pembukaan Pembelajaran": 20,
  "Kegiatan Inti": 40,
  "Asesmen dan Penutup": 25,
  "Pemanfaatan Teknologi Informasi": 15,
};

export default function AdminPenilaianAiPage() {
  const [systemPrompt, setSystemPrompt] = useState(DEFAULT_SYSTEM_PROMPT);
  const [skalaMaksimal, setSkalaMaksimal] = useState(100);
  const [isiOtomatis, setIsiOtomatis] = useState(true);
  const [bobotAspek, setBobotAspek] = useState<Record<string, number>>(DEFAULT_BOBOT_ASPEK);
  const [predikatList, setPredikatList] = useState<PredikatItem[]>([]);

  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/admin/pengaturan");
      if (res.ok) {
        const data = await res.json();
        const s = data.settings || {};
        if (s.ai_system_prompt) setSystemPrompt(s.ai_system_prompt);

        try {
          const rub = JSON.parse(s.ai_rubrik_json || DEFAULT_RUBRIK_JSON);
          setSkalaMaksimal(rub.skalaMaksimal || 100);
          setIsiOtomatis(rub.isiNilaiDokumenOtomatis !== false);
          if (rub.bobotAspek && typeof rub.bobotAspek === "object") {
            setBobotAspek({ ...DEFAULT_BOBOT_ASPEK, ...rub.bobotAspek });
          }
          if (Array.isArray(rub.predikat)) setPredikatList(rub.predikat);
        } catch {
          // ignore
        }
      }
    })();
  }, []);

  const totalBobot = Object.values(bobotAspek).reduce(
    (acc, v) => acc + (Number(v) || 0),
    0
  );

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setToast("");
    setErrMsg("");
    if (totalBobot !== 100) {
      setErrMsg(`Total bobot 4 aspek harus tepat 100% (saat ini ${totalBobot}%).`);
      return;
    }
    setSaving(true);
    try {
      const ai_rubrik_json = JSON.stringify(
        {
          skalaMaksimal,
          bobotAspek,
          isiNilaiDokumenOtomatis: isiOtomatis,
          predikat: predikatList,
        },
        null,
        2
      );

      const res = await fetch("/api/admin/pengaturan", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          settings: {
            ai_system_prompt: systemPrompt,
            ai_rubrik_json,
          },
        }),
      });
      if (res.ok) {
        setToast(
          "Pengaturan System Prompt AI Co-Evaluator, Bobot 4 Aspek & Rubrik GO SUPERVISI berhasil disimpan!"
        );
        setTimeout(() => setToast(""), 4500);
      } else {
        const d = await res.json().catch(() => ({}));
        setErrMsg(d.error || "Gagal menyimpan pengaturan.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-5xl">
      {errMsg && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold flex items-center gap-2"
        >
          <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" aria-hidden="true" />
          <span>{errMsg}</span>
        </div>
      )}
      {toast && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold flex items-center gap-2"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. System Prompt AI Co-Evaluator */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs font-bold">
              Mitra Analisis &amp; Format JSON
            </span>
            <h2 className="font-display font-bold text-lg text-slate-900 mt-1 flex items-center gap-2">
              <Bot className="w-5 h-5 text-blue-700" aria-hidden="true" />
              1. Editor System Prompt Asisten AI Co-Evaluator (GO SUPERVISI)
            </h2>
            <p className="text-xs text-slate-600">
              AI berperan sebagai mitra penyusun draf analisis supervisi akademik berbasis Kurikulum Merdeka dan Permendikdasmen No. 1 Tahun 2026 untuk ditinjau &amp; disahkan oleh Kepala Sekolah.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSystemPrompt(DEFAULT_SYSTEM_PROMPT)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Default
          </button>
        </div>

        <div>
          <label htmlFor="system-prompt-textarea" className="visually-hidden">
            System Prompt Asisten AI Co-Evaluator
          </label>
          <textarea
            id="system-prompt-textarea"
            rows={12}
            value={systemPrompt}
            onChange={(e) => setSystemPrompt(e.target.value)}
            className="w-full p-4 rounded-2xl border border-slate-400 bg-slate-50/70 text-xs font-mono leading-relaxed focus:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          />
        </div>
      </div>

      {/* 2. Editor Rubrik & Ambang Batas Predikat */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card space-y-4">
        <div className="border-b border-slate-100 pb-4">
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
            Rubrik Permendikdasmen
          </span>
          <h2 className="font-display font-bold text-lg text-slate-900 mt-1 flex items-center gap-2">
            <Sliders className="w-5 h-5 text-amber-700" aria-hidden="true" />
            2. Skala Nilai, Predikat Mutu &amp; Pengisian Otomatis Draf Laporan
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-blue-50/60 border border-blue-200/80">
          <label
            htmlFor="isi-otomatis-check"
            className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
          >
            <input
              id="isi-otomatis-check"
              type="checkbox"
              checked={isiOtomatis}
              onChange={(e) => setIsiOtomatis(e.target.checked)}
              className="rounded w-4 h-4"
            />
            Isi otomatis skor awal &amp; ringkasan temuan ke draf laporan PDF/Word (Kepala Sekolah tetap memegang hak edit &amp; pengesahan akhir)
          </label>
          <div className="flex items-center gap-2">
            <label
              htmlFor="skala-maksimal-input"
              className="text-xs font-bold text-slate-700"
            >
              Skala Maksimal:
            </label>
            <input
              id="skala-maksimal-input"
              type="number"
              value={skalaMaksimal}
              onChange={(e) => setSkalaMaksimal(Number(e.target.value) || 100)}
              className="w-20 px-2.5 py-1.5 rounded-xl border border-slate-400 text-xs font-bold bg-white"
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                Bobot Aspek Supervisi Akademik (Total Wajib 100%)
              </h3>
              <p className="text-xs text-slate-600">
                Digunakan kalkulator observasi Kepala Sekolah &amp; AI Co-Evaluator untuk menghitung skor berbobot 0–100.
              </p>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                totalBobot === 100
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : "bg-rose-100 text-rose-800 border border-rose-200"
              }`}
            >
              Total Bobot: {totalBobot}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {Object.entries(bobotAspek).map(([aspek, val], idx) => (
              <div key={aspek} className="p-3 rounded-xl bg-white border border-slate-200">
                <label
                  htmlFor={`bobot-aspek-${idx}`}
                  className="block text-xs font-bold text-slate-800 mb-1"
                >
                  {aspek} (%)
                </label>
                <input
                  id={`bobot-aspek-${idx}`}
                  type="number"
                  min={0}
                  max={100}
                  value={val}
                  onChange={(e) =>
                    setBobotAspek((prev) => ({
                      ...prev,
                      [aspek]: Number(e.target.value) || 0,
                    }))
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-400 text-sm font-bold bg-white"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {predikatList.map((p, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 items-center"
            >
              <div className="sm:col-span-3">
                <label
                  htmlFor={`predikat-label-${idx}`}
                  className="block text-xs font-bold text-slate-600 uppercase"
                >
                  Kategori Predikat
                </label>
                <input
                  id={`predikat-label-${idx}`}
                  type="text"
                  value={p.label}
                  onChange={(e) => {
                    const next = [...predikatList];
                    next[idx].label = e.target.value;
                    setPredikatList(next);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-400 text-xs font-bold bg-white mt-0.5"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor={`predikat-min-${idx}`}
                  className="block text-xs font-bold text-slate-600 uppercase"
                >
                  Ambang Skor Min
                </label>
                <input
                  id={`predikat-min-${idx}`}
                  type="number"
                  min={0}
                  max={100}
                  value={p.minSkor}
                  onChange={(e) => {
                    const next = [...predikatList];
                    next[idx].minSkor = Number(e.target.value);
                    setPredikatList(next);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-400 text-xs font-bold bg-white mt-0.5"
                />
              </div>
              <div className="sm:col-span-7">
                <label
                  htmlFor={`predikat-desc-${idx}`}
                  className="block text-xs font-bold text-slate-600 uppercase"
                >
                  Deskripsi Rubrik
                </label>
                <input
                  id={`predikat-desc-${idx}`}
                  type="text"
                  value={p.deskripsi}
                  onChange={(e) => {
                    const next = [...predikatList];
                    next[idx].deskripsi = e.target.value;
                    setPredikatList(next);
                  }}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-400 text-xs bg-white mt-0.5"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs shadow-md transition"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            {saving ? "Menyimpan..." : "Simpan Pengaturan Rubrik & AI"}
          </button>
        </div>
      </div>
    </form>
  );
}
