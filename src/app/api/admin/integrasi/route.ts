import { NextRequest, NextResponse } from "next/server";
import { requireAdminIT } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getAllSettingsDecrypted,
  logActivity,
  logIntegration,
} from "@/lib/settings";

export async function GET() {
  const { error } = await requireAdminIT();
  if (error) return error;

  const logs = await prisma.logIntegrasi.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ logs });
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdminIT();
  if (error) return error;

  try {
    const body = await req.json();
    const action = String(body.action || "");

    if (action === "simulasi_gagal") {
      await logIntegration({
        layanan: "Bot WA Shiroko",
        event: "simulasi_resiliensi",
        status: "gagal",
        ringkasanPayload: "Simulasi kegagalan webhook WhatsApp (Timeout 504)",
        payloadJSON: JSON.stringify({
          event: "test_message",
          nomorTujuan: "6281234567890",
          pesan: "[SIMULASI RETRY] Pengujian ketahanan pengiriman notifikasi GO SUPERVISI.",
        }),
        pesan: "Simulasi error jaringan untuk uji tombol Retry Admin IT.",
      });

      return NextResponse.json({
        success: true,
        message: "Log simulasi kegagalan berhasil ditambahkan.",
      });
    }

    if (action === "retry") {
      const id = String(body.id || "");
      const row = await prisma.logIntegrasi.findUnique({ where: { id } });
      if (!row) {
        return NextResponse.json(
          { error: "Entri log integrasi tidak ditemukan." },
          { status: 404 }
        );
      }

      if (row.layanan === "Bot WA Shiroko") {
        const settings = await getAllSettingsDecrypted();
        if (!settings.shiroko_url) {
          const msg = "URL gateway Bot WA Shiroko belum diisi.";
          const updated = await prisma.logIntegrasi.update({
            where: { id },
            data: {
              percobaan: { increment: 1 },
              status: "gagal",
              pesan: msg,
            },
          });
          return NextResponse.json({
            success: false,
            log: updated,
            message: msg,
          });
        }

        try {
          const res = await fetch(settings.shiroko_url, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-api-key": settings.shiroko_secret || "",
            },
            body: row.payloadJSON || "{}",
            signal: AbortSignal.timeout(8000),
          });
          const msg = res.ok
            ? `Retry berhasil dikirim (HTTP ${res.status})`
            : `Gateway merespons HTTP ${res.status}`;
          const updated = await prisma.logIntegrasi.update({
            where: { id },
            data: {
              percobaan: { increment: 1 },
              status: res.ok ? "berhasil" : "gagal",
              pesan: msg,
            },
          });

          await logActivity({
            userId: session.userId,
            namaUser: session.nama,
            role: "admin",
            aksi: "RETRY_INTEGRASI_WA",
            entitas: "integrasi",
            entitasId: id,
            nilaiLama: row.status,
            nilaiBaru: updated.status,
            detail: `Mencoba ulang webhook "${row.ringkasanPayload}": ${msg}`,
          });

          return NextResponse.json({
            success: res.ok,
            log: updated,
            message: msg,
          });
        } catch (err: unknown) {
          const msg =
            err instanceof Error
              ? err.message
              : "Server Bot WA belum merespons.";
          const updated = await prisma.logIntegrasi.update({
            where: { id },
            data: {
              percobaan: { increment: 1 },
              status: "gagal",
              pesan: msg,
            },
          });
          return NextResponse.json({
            success: false,
            log: updated,
            message: `Retry gagal: ${msg}`,
          });
        }
      }

      return NextResponse.json(
        {
          error:
            "Hanya log webhook Bot WA Shiroko yang mendukung retry payload otomatis.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err: unknown) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Gagal memproses aksi log integrasi.",
      },
      { status: 500 }
    );
  }
}
