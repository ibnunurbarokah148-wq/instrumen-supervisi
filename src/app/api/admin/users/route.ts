import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";

const ALLOWED_ROLES = new Set(["guru", "kepala_sekolah", "admin"]);

function getDefaultJabatan(role: string): string {
  if (role === "kepala_sekolah") return "Kepala Sekolah / Supervisor Utama";
  if (role === "admin") return "Administrator IT & Pengelola Server";
  return "Guru Mata Pelajaran";
}

export async function GET() {
  const { error } = await requireAdminIT();
  if (error) return error;

  const users = await prisma.user.findMany({
    select: {
      id: true,
      nama: true,
      email: true,
      nip: true,
      role: true,
      jabatan: true,
      unitKerja: true,
      nomorWA: true,
      mapel: true,
      aktif: true,
      lastLoginAt: true,
      createdAt: true,
      _count: {
        select: { penugasan: true, perangkat: true },
      },
    },
    orderBy: [{ role: "asc" }, { nama: "asc" }],
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  try {
    const body = await req.json();

    // Impor CSV massal akun Guru
    if (body.action === "import_csv") {
      const rows: {
        nama: string;
        email: string;
        nip?: string;
        mapel?: string;
        nomorWA?: string;
        password?: string;
      }[] = Array.isArray(body.rows) ? body.rows : [];

      if (rows.length === 0) {
        return NextResponse.json(
          { error: "Data CSV kosong atau format tidak sesuai." },
          { status: 400 }
        );
      }

      let importedCount = 0;
      const defaultHash = await bcrypt.hash("guru123", 10);

      for (const r of rows) {
        if (!r.nama || !r.email) continue;
        const cleanEmail = r.email.trim();
        const exists = await prisma.user.findUnique({
          where: { email: cleanEmail },
        });
        if (exists) continue;

        const hash = r.password
          ? await bcrypt.hash(r.password, 10)
          : defaultHash;

        await prisma.user.create({
          data: {
            nama: r.nama.trim(),
            email: cleanEmail,
            nip: r.nip?.trim() || null,
            mapel: r.mapel?.trim() || "Umum",
            nomorWA: r.nomorWA?.trim() || null,
            passwordHash: hash,
            role: "guru",
            jabatan: getDefaultJabatan("guru"),
            aktif: true,
          },
        });
        importedCount++;
      }

      await logActivity({
        userId: session.userId,
        namaUser: session.nama,
        role: "admin",
        aksi: "IMPOR_CSV_GURU",
        entitas: "user",
        nilaiBaru: `${importedCount} akun guru ditambahkan`,
        detail: `Admin IT mengimpor ${importedCount} akun guru baru melalui CSV`,
      });

      return NextResponse.json({
        success: true,
        importedCount,
        message: `Berhasil mengimpor ${importedCount} akun guru baru!`,
      });
    }

    // Tambah akun pengguna baru (Guru / Kepala Sekolah / Admin IT)
    const {
      nama,
      email,
      nip,
      role,
      jabatan,
      unitKerja,
      mapel,
      nomorWA,
      password,
    } = body;

    if (!nama || !email) {
      return NextResponse.json(
        { error: "Nama lengkap dan Email wajib diisi." },
        { status: 400 }
      );
    }

    const targetRole = String(role || "guru");
    if (!ALLOWED_ROLES.has(targetRole)) {
      return NextResponse.json(
        { error: "Role hanya boleh guru, kepala_sekolah, atau admin." },
        { status: 400 }
      );
    }

    const cleanEmail = String(email).trim();
    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email tersebut sudah terdaftar pada akun lain." },
        { status: 400 }
      );
    }

    const rawPass =
      typeof password === "string" && password.length >= 4
        ? password
        : targetRole === "guru"
        ? "guru123"
        : "admin123";
    const passwordHash = await bcrypt.hash(rawPass, 10);

    const created = await prisma.user.create({
      data: {
        nama: String(nama).trim(),
        email: cleanEmail,
        nip: nip ? String(nip).trim() : null,
        role: targetRole,
        jabatan: jabatan ? String(jabatan).trim() : getDefaultJabatan(targetRole),
        unitKerja: unitKerja ? String(unitKerja).trim() : "SDN 01 Menteng",
        mapel: mapel ? String(mapel).trim() : "Umum",
        nomorWA: nomorWA ? String(nomorWA).trim() : null,
        passwordHash,
        aktif: true,
      },
      select: {
        id: true,
        nama: true,
        email: true,
        nip: true,
        role: true,
        jabatan: true,
        unitKerja: true,
        nomorWA: true,
        mapel: true,
        aktif: true,
      },
    });

    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "admin",
      aksi: "TAMBAH_USER",
      entitas: "user",
      entitasId: created.id,
      nilaiBaru: `${created.nama} (${created.role})`,
      detail: `Menambahkan akun ${created.role}: ${created.nama} (${created.email})`,
    });

    return NextResponse.json({
      success: true,
      message: `Akun ${created.nama} (${created.role}) berhasil dibuat!`,
      user: created,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal memproses data pengguna.",
      },
      { status: 500 }
    );
  }
}
