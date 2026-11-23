"use client";

import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
} from "recharts";

interface AdminDashboardChartsProps {
  trenMingguan: { minggu: string; jumlahSupervisi: number; rataSkor: number }[];
  radarAspek: { aspek: string; rataRata: number; target: number }[];
}

export function AdminDashboardCharts({
  trenMingguan,
  radarAspek,
}: AdminDashboardChartsProps) {
  const trenSummary = trenMingguan
    .map((t) => `${t.minggu}: skor ${t.rataSkor}, ${t.jumlahSupervisi} supervisi`)
    .join("; ");

  const radarSummary = radarAspek
    .map((r) => `${r.aspek}: rata-rata ${r.rataRata} dari target ${r.target}`)
    .join("; ");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <figure className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
        <figcaption className="mb-4">
          <h2 className="font-display font-bold text-slate-900 text-base mb-1">
            Tren Supervisi &amp; Rata-Rata Skor per Minggu
          </h2>
          <p className="text-xs text-slate-600">
            Memantau jumlah instrumen selesai dan tren rata-rata skor mingguan.
          </p>
          {trenSummary && (
            <p className="visually-hidden">Ringkasan data mingguan: {trenSummary}</p>
          )}
        </figcaption>
        <div className="h-72" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trenMingguan}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="minggu" tick={{ fontSize: 12 }} />
              <YAxis yAxisId="left" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <YAxis
                yAxisId="right"
                orientation="right"
                allowDecimals={false}
                tick={{ fontSize: 12 }}
              />
              <Tooltip />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="rataSkor"
                name="Rata-rata Skor"
                stroke="#1d4ed8"
                strokeWidth={3}
                dot={{ r: 5 }}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="jumlahSupervisi"
                name="Supervisi Masuk"
                stroke="#0f766e"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </figure>

      <figure className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-card">
        <figcaption className="mb-4">
          <h2 className="font-display font-bold text-slate-900 text-base mb-1">
            Grafik Radar Rata-Rata Skor per Aspek
          </h2>
          <p className="text-xs text-slate-600">
            Perbandingan capaian seluruh guru terhadap standar target sekolah (85).
          </p>
          {radarSummary && (
            <p className="visually-hidden">Ringkasan aspek: {radarSummary}</p>
          )}
        </figcaption>
        <div className="h-72" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarAspek}>
              <PolarGrid stroke="#cbd5e1" />
              <PolarAngleAxis
                dataKey="aspek"
                tick={{ fontSize: 12, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={30}
                domain={[0, 100]}
                tick={{ fontSize: 10 }}
              />
              <Radar
                name="Rata-Rata Guru"
                dataKey="rataRata"
                stroke="#1d4ed8"
                fill="#3b82f6"
                fillOpacity={0.45}
              />
              <Radar
                name="Target Standar"
                dataKey="target"
                stroke="#0f766e"
                fill="#14b8a6"
                fillOpacity={0.15}
              />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </figure>
    </div>
  );
}
