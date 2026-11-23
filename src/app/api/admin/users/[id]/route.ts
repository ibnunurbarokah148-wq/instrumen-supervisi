import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { requireAdminIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { logActivity } from "@/lib/settings";

const ALLOWED_ROLES = new Set(["guru", "kepala_sekolah", "admin"]);

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    if (id === session.userId && body.aktif === false) {
      return NextResponse.json(
        { error: "Anda tidak dapat menonaktifkan akun Anda sendiri." },
        { status: 400 }
      );
    }
    if (id === session.userId && body.role && body.role !== "admin") {
      return NextResponse.json(
        { error: "Anda tidak dapat mengubah peran akun Admin IT milik sendiri." },
        { status: 400 }
      );
    }

    const updateData: Record<string, unknown> = {};
    if (typeof body.nama === "string") updateData.nama = body.nama.trim();
    if (typeof body.email === "string") updateData.email = body.email.trim();
    if (typeof body.nip === "string") updateData.nip = body.nip.trim() || null;
    if (typeof body.jabatan === "string")
      updateData.jabatan = body.jabatan.trim() || null;
    if (typeof body.unitKerja === "string")
      updateData.unitKerja = body.unitKerja.trim() || null;
    if (typeof body.mapel === "string") updateData.mapel = body.mapel.trim();
    if (typeof body.nomorWA === "string")
      updateData.nomorWA = body.nomorWA.trim() || null;
    if (typeof body.aktif === "boolean") updateData.aktif = body.aktif;

    if (typeof body.role === "string") {
      if (!ALLOWED_ROLES.has(body.role)) {
        return NextResponse.json(
          { error: "Role tidak valid. Pilih guru, kepala_sekolah, atau admin." },
          { status: 400 }
        );
      }
      updateData.role = body.role;
    }

    if (typeof body.newPassword === "string" && body.newPassword.length >= 4) {
      updateData.passwordHash = await bcrypt.hash(body.newPassword, 10);
    }

    const oldSnapshot = `Role: ${user.role}, Aktif: ${user.aktif}`;

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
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
      aksi: body.newPassword ? "RESET_PASSWORD_USER" : "UPDATE_USER",
      entitas: "user",
      entitasId: updated.id,
      nilaiLama: body.newPassword ? "Password lama" : oldSnapshot,
      nilaiBaru: body.newPassword
        ? "Password direset Admin IT"
        : `Role: ${updated.role}, Aktif: ${updated.aktif}`,
      detail: body.newPassword
        ? `Admin IT mereset password akun ${updated.nama} (${updated.role})`
        : `Memperbarui profil/akses ${updated.nama} (${updated.role}, Aktif: ${updated.aktif})`,
    });

    return NextResponse.json({
      success: true,
      message: body.newPassword
        ? `Password untuk ${updated.nama} berhasil direset!`
        : `Data ${updated.nama} berhasil diperbarui!`,
      user: updated,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memperbarui data pengguna.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  try {
    const { id } = await context.params;
    if (id === session.userId) {
      return NextResponse.json(
        { error: "Tidak dapat menghapus akun Admin IT yang sedang aktif." },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      return NextResponse.json(
        { error: "Akun pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.user.delete({ where: { id } });
    await logActivity({
      userId: session.userId,
      namaUser: session.nama,
      role: "admin",
      aksi: "HAPUS_USER",
      entitas: "user",
      entitasId: id,
      nilaiLama: `${user.nama} (${user.role})`,
      nilaiBaru: "Dihapus",
      detail: `Menghapus akun ${user.role}: ${user.nama} (${user.email})`,
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Gagal menghapus pengguna.",
      },
      { status: 500 }
    );
  }
}
