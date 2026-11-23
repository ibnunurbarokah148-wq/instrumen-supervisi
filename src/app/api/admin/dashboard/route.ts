import { NextResponse } from "next/server";
import { stat } from "node:fs/promises";
import path from "node:path";
import { requireAdminIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAllSettingsDecrypted } from "@/lib/settings";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  const { error } = await requireAdminIT();
  if (error) return error;

  await ensureSeeded(false);

  const [
    guruCount,
    kepsekCount,
    adminCount,
    aktifCount,
    instrumenCount,
    penugasanCount,
    hasilCount,
    perangkatCount,
    failedIntegrationsCount,
    totalIntegrationsCount,
    settings,
    recentLogs,
    recentIntegrations,
  ] = await Promise.all([
    prisma.user.count({ where: { role: "guru" } }),
    prisma.user.count({ where: { role: "kepala_sekolah" } }),
    prisma.user.count({ where: { role: "admin" } }),
    prisma.user.count({ where: { aktif: true } }),
    prisma.instrumen.count(),
    prisma.penugasan.count(),
    prisma.hasil.count(),
    prisma.perangkatSupervisi.count(),
    prisma.logIntegrasi.count({ where: { status: "gagal" } }),
    prisma.logIntegrasi.count(),
    getAllSettingsDecrypted(),
    prisma.logAktivitas.findMany({
      orderBy: { waktu: "desc" },
      take: 8,
    }),
    prisma.logIntegrasi.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  let dbConnected = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  let dbSizeKB = 0;
  try {
    const dbPath = path.join(process.cwd(), "prisma", "dev.db");
    const info = await stat(dbPath);
    dbSizeKB = Math.round(info.size / 1024);
  } catch {
    dbSizeKB = 0;
  }

  const mem = process.memoryUsage();
  const server = {
    nodeVersion: process.version,
    platform: process.platform,
    uptimeSec: Math.round(process.uptime()),
    memoryRssMB: Math.round(mem.rss / (1024 * 1024)),
    heapUsedMB: Math.round(mem.heapUsed / (1024 * 1024)),
    dbConnected,
    dbSizeKB,
    envMode: process.env.NODE_ENV || "development",
  };

  const statusKoneksi = {
    openai: {
      configured: Boolean(settings.openai_api_key?.trim()),
      baseUrl: settings.openai_base_url,
      model: settings.openai_model,
      label: settings.openai_api_key?.trim()
        ? "Terhubung (API Key Tersimpan)"
        : "Belum Diatur (API Key Kosong)",
    },
    shiroko: {
      enabled: settings.shiroko_enabled === "true",
      url: settings.shiroko_url,
      label:
        settings.shiroko_enabled === "true"
          ? "Aktif (Bot WA Siap)"
          : "Mode Pull API Aktif",
    },
  };

  return NextResponse.json({
    server,
    users: {
      guru: guruCount,
      kepala_sekolah: kepsekCount,
      admin: adminCount,
      total: guruCount + kepsekCount + adminCount,
      aktif: aktifCount,
    },
    entitas: {
      instrumen: instrumenCount,
      penugasan: penugasanCount,
      hasil: hasilCount,
      perangkat: perangkatCount,
      totalIntegrasi: totalIntegrationsCount,
      integrasiGagal: failedIntegrationsCount,
    },
    statusKoneksi,
    recentLogs,
    recentIntegrations,
  });
}
