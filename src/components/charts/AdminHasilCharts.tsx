"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  LineChart,
  Line,
} from "recharts";

interface AdminHasilChartsProps {
  selectedGuruNama: string;
  radarComparisonData: { aspek: string; skorGuru: number; rataSekolah: number }[];
  barPerbandinganGuru: { nama: string; skorTerakhir: number; rataSkor: number }[];
  trenWaktu: { tanggal: string; skor: number }[];
  distribusiSkor: { rentang: string; jumlah: number }[];
}

export function AdminHasilCharts({
  selectedGuruNama,
  radarComparisonData,
  barPerbandinganGuru,
  trenWaktu,
  distribusiSkor,
}: AdminHasilChartsProps) {
  const radarSummary = radarComparisonData
    .map((r) => `${r.aspek}: guru ${r.skorGuru}, sekolah ${r.rataSekolah}`)
    .join("; ");
  const barSummary = barPerbandinganGuru
    .map((b) => `${b.nama}: terakhir ${b.skorTerakhir}, rata-rata ${b.rataSkor}`)
    .join("; ");
  const distSummary = distribusiSkor
    .map((d) => `${d.rentang}: ${d.jumlah} guru`)
    .join("; ");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <figure className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
        <figcaption className="mb-3">
          <h2 className="font-display font-bold text-base text-slate-900">
            1. Radar Capaian Aspek (Guru vs Rata-Rata Sekolah)
          </h2>
          <p className="text-xs text-slate-600">
            Perbandingan aspek antara <strong>{selectedGuruNama}</strong> dan
            rata-rata sekolah.
          </p>
          {radarSummary && (
            <p className="visually-hidden">Ringkasan radar: {radarSummary}</p>
          )}
        </figcaption>
        <div className="h-64" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarComparisonData}>
              <PolarGrid stroke="#cbd5e1" />
              <PolarAngleAxis
                dataKey="aspek"
                tick={{ fontSize: 11, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fontSize: 10 }}
              />
              <Radar
                name="Skor Guru Terpilih"
                dataKey="skorGuru"
                stroke="#0f766e"
                fill="#14b8a6"
                fillOpacity={0.45}
              />
              <Radar
                name="Rata-Rata Sekolah"
                dataKey="rataSekolah"
                stroke="#1d4ed8"
                fill="#3b82f6"
                fillOpacity={0.25}
              />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </figure>

      <figure className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
        <figcaption className="mb-3">
          <h2 className="font-display font-bold text-base text-slate-900">
            2. Batang Perbandingan Skor Antar Guru
          </h2>
          <p className="text-xs text-slate-600">
            Perbandingan rata-rata skor dan capaian supervisi terakhir tiap guru.
          </p>
          {barSummary && (
            <p className="visually-hidden">Ringkasan antar guru: {barSummary}</p>
          )}
        </figcaption>
        <div className="h-64" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barPerbandinganGuru}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="nama" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="skorTerakhir"
                name="Skor Terakhir"
                fill="#1d4ed8"
                radius={[8, 8, 0, 0]}
              />
              <Bar
                dataKey="rataSkor"
                name="Rata-Rata"
                fill="#0f766e"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>

      <figure className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
        <figcaption className="mb-3">
          <h2 className="font-display font-bold text-base text-slate-900">
            3. Tren Nilai Supervisi dari Waktu ke Waktu
          </h2>
          <p className="text-xs text-slate-600">
            Perkembangan skor hasil evaluasi secara kronologis.
          </p>
        </figcaption>
        <div className="h-60" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trenWaktu}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="tanggal" tick={{ fontSize: 11 }} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 11 }} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="skor"
                name="Skor Evaluasi"
                stroke="#1d4ed8"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      <figure className="bg-white rounded-3xl border border-slate-200 p-6 shadow-card">
        <figcaption className="mb-3">
          <h2 className="font-display font-bold text-base text-slate-900">
            4. Distribusi Predikat Mutu (Permendikbudristek)
          </h2>
          <p className="text-xs text-slate-600">
            Sebaran hasil supervisi: Amat Baik (≥91), Baik (≥81), Cukup (≥71),
            Kurang.
          </p>
          {distSummary && (
            <p className="visually-hidden">Distribusi mutu: {distSummary}</p>
          )}
        </figcaption>
        <div className="h-60" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={distribusiSkor} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                dataKey="rentang"
                type="category"
                width={145}
                tick={{ fontSize: 11 }}
              />
              <Tooltip />
              <Bar
                dataKey="jumlah"
                name="Jumlah Guru"
                fill="#1d4ed8"
                radius={[0, 8, 8, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  );
}
