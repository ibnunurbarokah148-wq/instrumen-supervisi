"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  GraduationCap,
  ShieldCheck,
  Settings,
  Repeat,
} from "lucide-react";

type RoleKey = "guru" | "kepala_sekolah" | "admin";

const ROLES: {
  key: RoleKey;
  label: string;
  short: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "guru", label: "Guru", short: "Guru", icon: GraduationCap },
  {
    key: "kepala_sekolah",
    label: "Kepala Sekolah",
    short: "Kepsek",
    icon: ShieldCheck,
  },
  { key: "admin", label: "Admin IT", short: "Admin IT", icon: Settings },
];

export function RoleSwitcher({
  currentRole,
  dark = false,
}: {
  currentRole?: string;
  dark?: boolean;
}) {
  const router = useRouter();
  const [switching, setSwitching] = useState<string | null>(null);

  if (process.env.NEXT_PUBLIC_HIDE_DEMO_SWITCHER === "true") {
    return null;
  }

  const handleSwitch = async (role: RoleKey) => {
    setSwitching(role);
    try {
      const res = await fetch("/api/auth/switch-role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (res.ok && data.redirectTo) {
        router.push(data.redirectTo);
        router.refresh();
      }
    } finally {
      setSwitching(null);
    }
  };

  return (
    <div
      role="group"
      aria-label="Peralihan cepat peran demo"
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-xl border text-xs font-bold ${
        dark
          ? "bg-slate-800/90 border-slate-700 text-slate-200"
          : "bg-slate-100 border-slate-300 text-slate-700"
      }`}
    >
      <span className="hidden xl:inline-flex items-center gap-1 px-2 text-xs uppercase tracking-wider opacity-85">
        <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
        Demo Peran:
      </span>
      {ROLES.map((r) => {
        const Icon = r.icon;
        const active = currentRole === r.key;
        const isBusy = switching === r.key;
        return (
          <button
            key={r.key}
            type="button"
            aria-pressed={active}
            aria-label={`Masuk sebagai ${r.label}`}
            disabled={switching !== null}
            onClick={() => handleSwitch(r.key)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition ${
              active
                ? "bg-blue-700 text-white shadow-sm"
                : dark
                ? "hover:bg-slate-700 text-slate-200"
                : "hover:bg-white text-slate-700 hover:text-slate-900"
            } disabled:opacity-60`}
          >
            <Icon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isBusy ? "..." : r.short}</span>
          </button>
        );
      })}
    </div>
  );
}
