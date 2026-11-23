import { NextRequest, NextResponse } from "next/server";
import { requireGuru } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { parseStructuredJawaban } from "@/lib/ai-evaluator";
import { logActivity } from "@/lib/settings";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireGuru();
  if (error) return error;

  const { id } = await context.params;
  const [penugasan, perangkatTerbaru] = await Promise.all([
    prisma.penugasan.findUnique({
      where: { id },
      include: {
        guru: {
          select: {
            id: true,
            nama: true,
            nip: true,
            mapel: true,
            unitKerja: true,
            nomorWA: true,
          },
        },
        instrumen: {
          include: {
            pertanyaan: { orderBy: { urutan: "asc" } },
          },
        },
        jawaban: true,
        hasil: true,
      },
    }),
    prisma.perangkatSupervisi.findFirst({
      where: { guruId: session.userId },
      orderBy: { updatedAt: "desc" },
    }),
  ]);

  if (!penugasan) {
    return NextResponse.json(
      { error: "Tugas supervisi tidak ditemukan." },
      { status: 404 }
    );
  }

  if (penugasan.guruId !== session.userId) {
    return NextResponse.json(
      {
        error:
          "Akses ditolak (403): Anda hanya dapat mengakses data supervisi milik sendiri.",
      },
      { status: 403 }
    );
  }

  return NextResponse.json({ penugasan, perangkatTerbaru });
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireGuru();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const action = String(body.action || "draft");

    const penugasan = await prisma.penugasan.findUnique({
      where: { id },
      include: {
        instrumen: {
          include: {
            pertanyaan: { orderBy: { urutan: "asc" } },
          },
        },
        hasil: true,
      },
    });

    if (!penugasan) {
      return NextResponse.json(
        { error: "Tugas supervisi tidak ditemukan." },
        { status: 404 }
      );
    }

    if (penugasan.guruId !== session.userId) {
      return NextResponse.json(
        { error: "Akses ditolak (403): Bukan penugasan milik Anda." },
        { status: 403 }
      );
    }

    // Update progres RTL oleh Guru (pada laporan yang sudah memiliki RTL Kepala Sekolah)
    if (action === "update_rtl_progres") {
      if (!penugasan.hasil) {
        return NextResponse.json(
          { error: "Hasil supervisi tidak ditemukan." },
          { status: 404 }
        );
      }
      const rtlProgres = String(body.rtlProgres || "Sedang Berjalan");
      const oldProgress = penugasan.hasil.rtlProgres;
      const updatedHasil = await prisma.hasil.update({
        where: { id: penugasan.hasil.id },
        data: { rtlProgres },
      });
      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "guru",
        aksi: "UPDATE_PROGRES_RTL",
        entitas: "hasil",
        entitasId: updatedHasil.id,
        nilaiLama: oldProgress,
        nilaiBaru: rtlProgres,
        detail: `${session.nama} memperbarui progres RTL menjadi "${rtlProgres}"`,
      });
      return NextResponse.json({
        success: true,
        hasil: updatedHasil,
        message: `Progres Rencana Tindak Lanjut diperbarui menjadi: ${rtlProgres}`,
      });
    }

    // Simpan Refleksi Pasca-Observasi oleh Guru (diizinkan meski laporan sudah disahkan)
    if (action === "simpan_refleksi") {
      if (!penugasan.hasil) {
        return NextResponse.json(
          { error: "Belum ada laporan hasil supervisi untuk direfleksikan." },
          { status: 404 }
        );
      }
      const refleksiPositif = String(body.refleksiPositif || "").trim();
      const refleksiKendala = String(body.refleksiKendala || "").trim();
      const refleksiAksi = String(body.refleksiAksi || "").trim();

      if (!refleksiPositif || !refleksiKendala || !refleksiAksi) {
        return NextResponse.json(
          { error: "Ketiga bagian refleksi pasca-observasi wajib diisi." },
          { status: 400 }
        );
      }

      const updatedHasil = await prisma.hasil.update({
        where: { id: penugasan.hasil.id },
        data: {
          refleksiPositif,
          refleksiKendala,
          refleksiAksi,
          refleksiUpdatedAt: new Date(),
        },
      });

      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "guru",
        aksi: "SIMPAN_REFLEKSI_GURU",
        entitas: "hasil",
        entitasId: updatedHasil.id,
        nilaiBaru: "Refleksi pasca-observasi diperbarui",
        detail: `${session.nama} menyimpan catatan refleksi mandiri pasca-observasi`,
      });

      return NextResponse.json({
        success: true,
        hasil: updatedHasil,
        message: "Catatan refleksi pasca-observasi berhasil disimpan.",
      });
    }

    // Tolak aksi generate AI / penilaian langsung oleh Guru
    if (action === "submit" || action === "retry") {
      return NextResponse.json(
        {
          error:
            "Penilaian dan analisis AI dilakukan oleh Kepala Sekolah setelah verifikasi berkas.",
        },
        { status: 403 }
      );
    }

    // Cegah perubahan instrumen jika laporan sudah disahkan (Immutable)
    if (penugasan.hasil?.disahkan) {
      return NextResponse.json(
        {
          error:
            "Instrumen tidak dapat diubah karena laporan telah disahkan permanen (Immutable) oleh Kepala Sekolah.",
        },
        { status: 403 }
      );
    }

    // Simpan jawaban terstruktur ({ nilai, catatan, buktiUrl }) atau nilai sederhana
    const answers: Record<string, unknown> =
      body.answers && typeof body.answers === "object" ? body.answers : {};

    for (const [pertanyaanId, val] of Object.entries(answers)) {
      if (val === undefined) continue;
      await prisma.jawaban.upsert({
        where: {
          penugasanId_pertanyaanId: {
            penugasanId: id,
            pertanyaanId,
          },
        },
        update: { nilaiJSON: JSON.stringify(val) },
        create: {
          penugasanId: id,
          pertanyaanId,
          nilaiJSON: JSON.stringify(val),
        },
      });
    }

    // 1. Simpan Draft Otomatis
    if (action === "draft") {
      if (penugasan.status === "belum" || penugasan.status === "perlu_revisi") {
        await prisma.penugasan.update({
          where: { id },
          data: { status: "draft" },
        });
      }
      return NextResponse.json({
        success: true,
        savedAt: new Date().toISOString(),
        message: "Draf evaluasi diri tersimpan otomatis.",
      });
    }

    // Validasi pertanyaan wajib untuk submit_verifikasi maupun submit (evaluasi AI)
    if (action === "submit_verifikasi" || action === "submit") {
      const savedJawaban = await prisma.jawaban.findMany({
        where: { penugasanId: id },
      });
      const ansMap = new Map(
        savedJawaban.map((j) => [j.pertanyaanId, parseStructuredJawaban(j.nilaiJSON)])
      );

      for (const q of penugasan.instrumen.pertanyaan) {
        if (q.wajib) {
          const parsed = ansMap.get(q.id);
          if (
            !parsed ||
            parsed.nilai === undefined ||
            parsed.nilai === null ||
            String(parsed.nilai).trim() === ""
          ) {
            return NextResponse.json(
              {
                error: `Indikator wajib nomor ${q.urutan} pada aspek "${q.aspek}" belum diisi.`,
              },
              { status: 400 }
            );
          }
        }
      }
    }

    // 2. Ajukan Verifikasi Pra-Observasi ke Kepala Sekolah
    if (action === "submit_verifikasi") {
      const prevStatus = penugasan.status;
      const nextStatus = "menunggu_verifikasi";

      await prisma.penugasan.update({
        where: { id },
        data: {
          status: nextStatus,
          catatanVerifikasi: null,
        },
      });

      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "guru",
        aksi: "AJUKAN_VERIFIKASI_SUPERVISI",
        entitas: "penugasan",
        entitasId: id,
        nilaiLama: prevStatus,
        nilaiBaru: nextStatus,
        detail: `${session.nama} mengajukan evaluasi diri & bukti instrumen "${penugasan.instrumen.judul}" untuk verifikasi Kepala Sekolah`,
      });

      return NextResponse.json({
        success: true,
        status: nextStatus,
        penugasanId: id,
        message:
          "Evaluasi diri & berkas berhasil diajukan untuk Verifikasi Kepala Sekolah.",
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memproses jawaban.",
      },
      { status: 500 }
    );
  }
}
