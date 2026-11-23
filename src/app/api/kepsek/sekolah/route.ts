import { NextRequest, NextResponse } from "next/server";
import { requireKepsek } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_PROFIL_SEKOLAH_JSON,
  DEFAULT_TEMPLATE_DOKUMEN_JSON,
  getAllSettingsDecrypted,
  logActivity,
  saveSettings,
} from "@/lib/settings";

export async function GET() {
  const { error } = await requireKepsek();
  if (error) return error;

  const [settings, guruList] = await Promise.all([
    getAllSettingsDecrypted(),
    prisma.user.findMany({
      where: { role: "guru" },
      select: {
        id: true,
        nama: true,
        email: true,
        nip: true,
        mapel: true,
        jabatan: true,
        aktif: true,
        _count: { select: { penugasan: true } },
      },
      orderBy: { nama: "asc" },
    }),
  ]);

  let profilSekolah = JSON.parse(DEFAULT_PROFIL_SEKOLAH_JSON);
  try {
    profilSekolah = JSON.parse(
      settings.profil_sekolah_json || DEFAULT_PROFIL_SEKOLAH_JSON
    );
  } catch {
    // fallback default
  }

  let dokumenTemplate = JSON.parse(DEFAULT_TEMPLATE_DOKUMEN_JSON);
  try {
    dokumenTemplate = JSON.parse(
      settings.dokumen_template_json || DEFAULT_TEMPLATE_DOKUMEN_JSON
    );
  } catch {
    // fallback default
  }

  return NextResponse.json({
    profilSekolah,
    dokumenTemplate,
    guruList,
  });
}

export async function PUT(req: NextRequest) {
  const { session, error } = await requireKepsek();
  if (error) return error;

  try {
    const body = await req.json();
    const updates: Record<string, string> = {};

    if (body.profilSekolah && typeof body.profilSekolah === "object") {
      updates.profil_sekolah_json = JSON.stringify(body.profilSekolah, null, 2);
    }
    if (body.dokumenTemplate && typeof body.dokumenTemplate === "object") {
      updates.dokumen_template_json = JSON.stringify(
        body.dokumenTemplate,
        null,
        2
      );
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        { error: "Tidak ada data profil atau kop sekolah yang dikirim." },
        { status: 400 }
      );
    }

    await saveSettings(updates);
    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "kepala_sekolah",
      aksi: "UPDATE_PROFIL_KOP_SEKOLAH",
      entitas: "sekolah",
      detail: `${session.nama} memperbarui Profil Sekolah & Kop Laporan Supervisi resmi`,
    });

    return NextResponse.json({
      success: true,
      message: "Profil sekolah & template kop laporan berhasil diperbarui!",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan profil sekolah.",
      },
      { status: 500 }
    );
  }
}
