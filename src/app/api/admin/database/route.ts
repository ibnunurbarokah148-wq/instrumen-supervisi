import { NextRequest, NextResponse } from "next/server";
import { stat } from "node:fs/promises";
import path from "node:path";
import { requireAdminIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  const exportType = req.nextUrl.searchParams.get("export");

  if (exportType === "csv") {
    const hasilList = await prisma.hasil.findMany({
      where: { status: "selesai" },
      include: {
        penugasan: {
          include: { guru: true, instrumen: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "No",
      "No Registrasi",
      "Nama Guru",
      "NIP",
      "Email",
      "Mata Pelajaran",
      "Instrumen",
      "Versi",
      "Tanggal Evaluasi",
      "Skor Total",
      "Predikat",
      "Status Pengesahan",
      "RTL Kepala Sekolah",
      "Progres RTL",
    ];

    const rows = hasilList.map((h, idx) => [
      String(idx + 1),
      `"${(h.nomorRegistrasi || "-").replace(/"/g, '""')}"`,
      `"${h.penugasan.guru.nama.replace(/"/g, '""')}"`,
      `"${(h.penugasan.guru.nip || "-").replace(/"/g, '""')}"`,
      `"${h.penugasan.guru.email}"`,
      `"${(h.penugasan.guru.mapel || "Umum").replace(/"/g, '""')}"`,
      `"${h.penugasan.instrumen.judul.replace(/"/g, '""')}"`,
      `v${h.penugasan.instrumen.versi}`,
      `"${new Date(h.createdAt).toLocaleDateString("id-ID")}"`,
      String(h.skorTotal),
      `"${h.predikat}"`,
      `"${h.disahkan ? "Disahkan (" + (h.disahkanOleh || "Kepsek") + ")" : "Draf"}"`,
      `"${(h.rtlRekomendasi || "-").replace(/"/g, '""')}"`,
      `"${h.rtlProgres || "Belum Dimulai"}"`,
    ]);

    const csvContent =
      "\uFEFF" + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "admin",
      aksi: "BACKUP_REKAP_CSV",
      entitas: "database",
      detail: `Admin IT mengunduh cadangan rekap CSV independen (${hasilList.length} baris)`,
    });

    return new NextResponse(csvContent, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="Backup_Rekap_Supervisi_GO_SUPERVISI.csv"`,
      },
    });
  }

  if (exportType === "json") {
    const [users, instrumen, penugasan, hasil, perangkat, logsIntegrasi] =
      await Promise.all([
        prisma.user.findMany({
          select: {
            id: true,
            nama: true,
            email: true,
            nip: true,
            role: true,
            jabatan: true,
            unitKerja: true,
            mapel: true,
            aktif: true,
            createdAt: true,
          },
        }),
        prisma.instrumen.findMany({ include: { pertanyaan: true } }),
        prisma.penugasan.findMany(),
        prisma.hasil.findMany(),
        prisma.perangkatSupervisi.findMany(),
        prisma.logIntegrasi.findMany(),
      ]);

    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "admin",
      aksi: "BACKUP_JSON_SISTEM",
      entitas: "database",
      detail: "Admin IT mengunduh cadangan JSON database sistem (non-kredensial)",
    });

    const bundle = {
      exportedAt: new Date().toISOString(),
      exportedBy: session.nama,
      data: { users, instrumen, penugasan, hasil, perangkat, logsIntegrasi },
    };

    return new NextResponse(JSON.stringify(bundle, null, 2), {
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="GO_SUPERVISI_Backup_${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  }

  const [
    usersCount,
    instrumenCount,
    penugasanCount,
    hasilCount,
    perangkatCount,
    logsCount,
    integrasiCount,
    endorsedReports,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.instrumen.count(),
    prisma.penugasan.count(),
    prisma.hasil.count(),
    prisma.perangkatSupervisi.count(),
    prisma.logAktivitas.count(),
    prisma.logIntegrasi.count(),
    prisma.hasil.findMany({
      where: { disahkan: true },
      select: {
        id: true,
        penugasanId: true,
        nomorRegistrasi: true,
        disahkan: true,
        disahkanOleh: true,
        disahkanPada: true,
        penugasan: {
          select: {
            guru: { select: { nama: true, nip: true } },
            instrumen: { select: { judul: true } },
          },
        },
      },
      orderBy: { disahkanPada: "desc" },
    }),
  ]);

  let dbConnected = false;
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbConnected = true;
  } catch {
    dbConnected = false;
  }

  let fileSizeKB = 0;
  let lastModified = "";
  try {
    const dbPath = path.join(process.cwd(), "prisma", "dev.db");
    const info = await stat(dbPath);
    fileSizeKB = Math.round(info.size / 1024);
    lastModified = info.mtime.toISOString();
  } catch {
    // ignore
  }

  return NextResponse.json({
    health: {
      connected: dbConnected,
      provider: "SQLite (Prisma ORM)",
      fileSizeKB,
      lastModified,
      nodeVersion: process.version,
    },
    counts: {
      users: usersCount,
      instrumen: instrumenCount,
      penugasan: penugasanCount,
      hasil: hasilCount,
      perangkat: perangkatCount,
      logAktivitas: logsCount,
      logIntegrasi: integrasiCount,
    },
    endorsedReports,
  });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  try {
    const body = await req.json();
    const action = String(body.action || "");

    // Buka Kunci Administratif Darurat Laporan (Tanpa Mengedit Nilai Substantif)
    if (action === "buka_kunci_laporan") {
      const hasilId = String(body.hasilId || "");
      const alasan = String(body.alasan || "").trim();

      if (!hasilId) {
        return NextResponse.json(
          { error: "ID laporan wajib dipilih." },
          { status: 400 }
        );
      }
      if (alasan.length < 10) {
        return NextResponse.json(
          { error: "Alasan pembukaan kunci wajib diisi minimal 10 karakter." },
          { status: 400 }
        );
      }

      const existing = await prisma.hasil.findUnique({
        where: { id: hasilId },
        include: { penugasan: { include: { guru: true } } },
      });
      if (!existing || !existing.disahkan) {
        return NextResponse.json(
          { error: "Laporan yang disahkan tidak ditemukan." },
          { status: 404 }
        );
      }

      await prisma.hasil.update({
        where: { id: existing.id },
        data: {
          disahkan: false,
          alasanBukaKunci: alasan,
        },
      });
      await prisma.penugasan.update({
        where: { id: existing.penugasanId },
        data: { status: "menunggu_pengesahan" },
      });

      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "admin",
        aksi: "BUKA_KUNCI_LAPORAN",
        entitas: "hasil",
        entitasId: existing.id,
        nilaiLama: `Disahkan (${existing.nomorRegistrasi || existing.id})`,
        nilaiBaru: `Dibuka Kuncinya -> Menunggu Pengesahan | Alasan: ${alasan}`,
        detail: `Admin IT (${session.nama}) membuka kunci pengesahan laporan ${existing.penugasan.guru.nama}. Alasan: ${alasan}`,
      });

      return NextResponse.json({
        success: true,
        message: `Kunci pengesahan laporan ${existing.penugasan.guru.nama} berhasil dibuka. Kepala Sekolah kini dapat memeriksa ulang.`,
      });
    }

    if (action === "reset_demo") {
      if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
          {
            error:
              "Reset data demo dinonaktifkan pada mode produksi demi keamanan data.",
          },
          { status: 403 }
        );
      }
      await ensureSeeded(true);
      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "admin",
        aksi: "RESET_DATA_DEMO",
        entitas: "database",
        detail: "Admin IT memuat ulang seluruh data contoh GO SUPERVISI 3-Role",
      });
      return NextResponse.json({
        success: true,
        message: "Data contoh (Demo GO SUPERVISI 3-Role) berhasil dimuat ulang!",
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal menjalankan utilitas database.",
      },
      { status: 500 }
    );
  }
}
