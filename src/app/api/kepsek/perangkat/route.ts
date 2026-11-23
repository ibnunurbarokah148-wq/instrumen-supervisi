import { NextRequest, NextResponse } from "next/server";
import { requireKepsek } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  const { error } = await requireKepsek();
  if (error) return error;

  await ensureSeeded(false);

  const [perangkat, guruList] = await Promise.all([
    prisma.perangkatSupervisi.findMany({
      include: {
        guru: {
          select: {
            id: true,
            nama: true,
            email: true,
            nip: true,
            mapel: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.user.findMany({
      where: { role: "guru", aktif: true },
      select: { id: true, nama: true, mapel: true, nip: true },
      orderBy: { nama: "asc" },
    }),
  ]);

  return NextResponse.json({ perangkat, guruList });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireKepsek();
  if (error) return error;

  try {
    const body = await req.json();

    // Aksi Verifikasi Berkas oleh Kepala Sekolah
    if (body.action === "verifikasi") {
      const id = String(body.id || "");
      const statusVerifikasi = String(body.statusVerifikasi || "lengkap");
      const catatanSupervisor = body.catatanSupervisor
        ? String(body.catatanSupervisor).trim()
        : null;

      if (statusVerifikasi === "revisi" && !catatanSupervisor) {
        return NextResponse.json(
          {
            error:
              "Catatan alasan perbaikan wajib diisi saat mengembalikan berkas (Perlu Revisi).",
          },
          { status: 400 }
        );
      }

      const prevRecord = await prisma.perangkatSupervisi.findUnique({
        where: { id },
        select: { statusVerifikasi: true },
      });
      if (!prevRecord) {
        return NextResponse.json(
          { error: "Berkas perangkat tidak ditemukan." },
          { status: 404 }
        );
      }

      const updated = await prisma.perangkatSupervisi.update({
        where: { id },
        data: {
          statusVerifikasi,
          catatanSupervisor,
          diverifikasiOleh: session.nama,
          diverifikasiPada: new Date(),
        },
        include: {
          guru: { select: { id: true, nama: true, mapel: true } },
        },
      });

      if (statusVerifikasi === "lengkap") {
        await prisma.penugasan.updateMany({
          where: {
            guruId: updated.guruId,
            status: { in: ["menunggu_verifikasi", "perlu_revisi"] },
          },
          data: {
            status: "dalam_penilaian",
            diverifikasiOleh: session.nama,
            diverifikasiPada: new Date(),
            catatanVerifikasi:
              catatanSupervisor || "Berkas perangkat pembelajaran disetujui.",
          },
        });
      } else if (statusVerifikasi === "revisi") {
        await prisma.penugasan.updateMany({
          where: {
            guruId: updated.guruId,
            status: { in: ["menunggu_verifikasi", "dalam_penilaian"] },
          },
          data: {
            status: "perlu_revisi",
            diverifikasiOleh: session.nama,
            diverifikasiPada: new Date(),
            catatanVerifikasi: catatanSupervisor,
          },
        });
      }

      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "kepala_sekolah",
        aksi: "VERIFIKASI_PERANGKAT_AJAR",
        entitas: "perangkat",
        entitasId: updated.id,
        nilaiLama: prevRecord.statusVerifikasi,
        nilaiBaru: statusVerifikasi,
        detail: `${session.nama} memverifikasi perangkat "${updated.judulPembelajaran}" milik ${updated.guru.nama} dengan status: ${statusVerifikasi.toUpperCase()}`,
      });

      return NextResponse.json({
        success: true,
        message: `Status verifikasi perangkat ${updated.guru.nama} berhasil diperbarui (${statusVerifikasi})!`,
        perangkat: updated,
      });
    }

    return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memproses verifikasi perangkat.",
      },
      { status: 500 }
    );
  }
}
