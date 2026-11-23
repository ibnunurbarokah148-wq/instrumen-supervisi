import { NextRequest, NextResponse } from "next/server";
import { requireKepsek } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";
import { triggerShirokoWebhook } from "@/lib/ai-evaluator";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  const { error } = await requireKepsek();
  if (error) return error;

  await ensureSeeded(false);

  const [penugasan, instrumenAktif, guruList] = await Promise.all([
    prisma.penugasan.findMany({
      include: {
        guru: {
          select: {
            id: true,
            nama: true,
            email: true,
            nip: true,
            mapel: true,
            nomorWA: true,
          },
        },
        instrumen: {
          select: {
            id: true,
            judul: true,
            versi: true,
            _count: { select: { pertanyaan: true } },
          },
        },
        _count: { select: { jawaban: true } },
        hasil: {
          select: {
            id: true,
            skorTotal: true,
            predikat: true,
            disahkan: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.instrumen.findMany({
      where: { status: "aktif" },
      select: {
        id: true,
        judul: true,
        versi: true,
        _count: { select: { pertanyaan: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "guru", aktif: true },
      select: {
        id: true,
        nama: true,
        email: true,
        nip: true,
        mapel: true,
        nomorWA: true,
      },
      orderBy: { nama: "asc" },
    }),
  ]);

  return NextResponse.json({ penugasan, instrumenAktif, guruList });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireKepsek();
  if (error) return error;

  try {
    const body = await req.json();
    const instrumenId = String(body.instrumenId || "").trim();
    const guruIds: string[] = Array.isArray(body.guruIds) ? body.guruIds : [];
    const tenggatStr = String(body.tenggat || "").trim();
    const tanggalObservasiStr = body.tanggalObservasi
      ? String(body.tanggalObservasi).trim()
      : "";
    const topikPembelajaran = body.topikPembelajaran
      ? String(body.topikPembelajaran).trim()
      : null;
    const kelasFase = body.kelasFase ? String(body.kelasFase).trim() : null;
    const kirimNotifikasiWA = Boolean(body.kirimNotifikasiWA);

    if (!instrumenId || guruIds.length === 0 || !tenggatStr) {
      return NextResponse.json(
        { error: "Pilih instrumen, minimal 1 guru, dan tanggal tenggat." },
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

    const tenggat = new Date(tenggatStr);
    const tanggalObservasi = tanggalObservasiStr
      ? new Date(tanggalObservasiStr)
      : null;

    let assignedCount = 0;
    for (const gId of guruIds) {
      await prisma.penugasan.create({
        data: {
          instrumenId,
          guruId: gId,
          tenggat,
          tanggalObservasi,
          topikPembelajaran,
          kelasFase,
          dibuatOlehRole: "kepala_sekolah",
          status: "belum",
        },
      });
      assignedCount++;
    }

    if (kirimNotifikasiWA) {
      const assignedGurus = await prisma.user.findMany({
        where: { id: { in: guruIds }, role: "guru" },
        select: { id: true, nama: true, nomorWA: true },
      });
      triggerShirokoWebhook(
        {
          event: "penugasan_supervisi_baru",
          instrumen: instrumen.judul,
          tenggat: tenggatStr,
          tanggalObservasi: tanggalObservasiStr || null,
          jumlahGuru: assignedCount,
          gurus: assignedGurus,
        },
        instrumenId
      ).catch(() => {});
    }

    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "kepala_sekolah",
      aksi: "PENUGASAN_INSTRUMEN",
      entitas: "penugasan",
      entitasId: instrumenId,
      nilaiBaru: `${assignedCount} guru (Tenggat: ${tenggatStr})`,
      detail: `${session.nama} menjadwalkan supervisi "${instrumen.judul}" kepada ${assignedCount} guru`,
    });

    return NextResponse.json({
      success: true,
      message: `Jadwal supervisi "${instrumen.judul}" berhasil dikirim kepada ${assignedCount} guru!`,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal membuat penugasan supervisi.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireKepsek();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "ID penugasan wajib disertakan." },
      { status: 400 }
    );
  }

  const existing = await prisma.penugasan.findUnique({
    where: { id },
    include: { hasil: true, guru: { select: { nama: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Penugasan tidak ditemukan." },
      { status: 404 }
    );
  }
  if (existing.hasil?.disahkan) {
    return NextResponse.json(
      { error: "Penugasan dengan laporan yang telah disahkan tidak boleh dihapus." },
      { status: 403 }
    );
  }

  await prisma.penugasan.delete({ where: { id } });
  await logActivity({
    userId: session.userId,
    namaUser: session.nama,
    role: "kepala_sekolah",
    aksi: "HAPUS_PENUGASAN",
    entitas: "penugasan",
    entitasId: id,
    detail: `${session.nama} menghapus jadwal supervisi untuk ${existing.guru.nama}`,
  });

  return NextResponse.json({ success: true });
}
