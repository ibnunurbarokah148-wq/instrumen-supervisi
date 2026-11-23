"use client";

import React, { useId } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface GuruTrendChartProps {
  riwayatTren: { periode: string; skorTotal: number; predikat?: string }[];
}

export function GuruTrendChart({ riwayatTren }: GuruTrendChartProps) {
  const gradId = `skorGrad-${useId().replace(/:/g, "")}`;
  const summary = riwayatTren
    .map((r) => `${r.periode}: skor ${Math.round(r.skorTotal)}`)
    .join("; ");

  return (
    <figure>
      {summary && (
        <figcaption className="visually-hidden">
          Grafik perkembangan skor supervisi: {summary}
        </figcaption>
      )}
      <div className="h-44 w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={riwayatTren}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#1d4ed8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="periode" tick={{ fontSize: 11 }} />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Area
              type="monotone"
              dataKey="skorTotal"
              name="Skor Supervisi"
              stroke="#1d4ed8"
              strokeWidth={2.5}
              fillOpacity={1}
              fill={`url(#${gradId})`}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
