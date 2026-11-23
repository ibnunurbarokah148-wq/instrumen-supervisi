import { NextRequest, NextResponse } from "next/server";
import { requireGuru } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";

export async function POST(req: NextRequest) {
  const { session, error } = await requireGuru();
  if (error) return error;

  try {
    const body = await req.json();
    const instrumenId = String(body.instrumenId || "").trim();
    const topikPembelajaran = String(body.topikPembelajaran || "").trim();
    const kelasFase = String(body.kelasFase || "").trim();
    const tanggalObservasiRaw = String(body.tanggalObservasi || "").trim();

    if (!instrumenId || !topikPembelajaran || !tanggalObservasiRaw) {
      return NextResponse.json(
        {
          error:
            "Instrumen, topik pembelajaran, dan rencana tanggal observasi wajib diisi.",
        },
        { status: 400 }
      );
    }

    const instrumen = await prisma.instrumen.findUnique({
      where: { id: instrumenId },
    });
    if (!instrumen || instrumen.status !== "aktif") {
      return NextResponse.json(
        { error: "Instrumen supervisi aktif tidak ditemukan." },
        { status: 404 }
      );
    }

    const tanggalObservasi = new Date(tanggalObservasiRaw);
    if (isNaN(tanggalObservasi.getTime())) {
      return NextResponse.json(
        { error: "Format tanggal observasi tidak valid." },
        { status: 400 }
      );
    }

    const created = await prisma.penugasan.create({
      data: {
        instrumenId: instrumen.id,
        guruId: session.userId,
        tenggat: tanggalObservasi,
        tanggalObservasi,
        topikPembelajaran,
        kelasFase: kelasFase || "Umum",
        dibuatOlehRole: "guru",
        status: "draft",
      },
      include: {
        instrumen: {
          select: { id: true, judul: true, versi: true },
        },
      },
    });

    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "guru",
      aksi: "AJUKAN_JADWAL_SUPERVISI",
      entitas: "penugasan",
      entitasId: created.id,
      nilaiBaru: `Draf (${topikPembelajaran})`,
      detail: `${session.nama} mengajukan jadwal supervisi mandiri untuk instrumen "${instrumen.judul}" (${topikPembelajaran})`,
    });

    return NextResponse.json({
      success: true,
      penugasan: created,
      message: "Usulan jadwal supervisi berhasil dibuat! Silakan isi evaluasi diri dan ajukan verifikasi.",
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membuat usulan jadwal supervisi.",
      },
      { status: 500 }
    );
  }
}
