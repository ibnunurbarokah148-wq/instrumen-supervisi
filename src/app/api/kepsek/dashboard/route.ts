import { NextResponse } from "next/server";
import { requireKepsek } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed-data";

export async function GET() {
  const { error } = await requireKepsek();
  if (error) return error;

  await ensureSeeded(false);

  const [totalGuru, penugasanAll, hasilList, perangkatCount, recentLogs] =
    await Promise.all([
      prisma.user.count({ where: { role: "guru", aktif: true } }),
      prisma.penugasan.findMany({
        include: {
          guru: { select: { id: true, nama: true, mapel: true, nip: true } },
          instrumen: { select: { id: true, judul: true, versi: true } },
          hasil: {
            select: {
              id: true,
              skorTotal: true,
              predikat: true,
              disahkan: true,
              rtlRekomendasi: true,
              rtlProgres: true,
            },
          },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.hasil.findMany({
        where: { status: "selesai" },
        include: {
          penugasan: {
            include: {
              guru: { select: { nama: true, mapel: true } },
              instrumen: { select: { judul: true } },
            },
          },
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.perangkatSupervisi.count({
        where: { statusVerifikasi: "menunggu" },
      }),
      prisma.logAktivitas.findMany({
        where: {
          role: { in: ["kepala_sekolah", "guru"] },
        },
        orderBy: { waktu: "desc" },
        take: 10,
      }),
    ]);

  const totalSupervisi = hasilList.length;
  const totalDisahkan = hasilList.filter((h) => h.disahkan).length;
  const totalTindakLanjut = hasilList.filter((h) =>
    Boolean(h.rtlRekomendasi)
  ).length;

  const pipeline = {
    belum: penugasanAll.filter(
      (p) => p.status === "belum" || p.status === "draft"
    ).length,
    menungguVerifikasi: penugasanAll.filter(
      (p) => p.status === "menunggu_verifikasi"
    ).length,
    perluRevisi: penugasanAll.filter((p) => p.status === "perlu_revisi").length,
    dalamPenilaian: penugasanAll.filter((p) => p.status === "dalam_penilaian")
      .length,
    menungguPengesahan: penugasanAll.filter(
      (p) => p.status === "menunggu_pengesahan"
    ).length,
    disahkan: penugasanAll.filter((p) => p.status === "selesai").length,
    tindakLanjut: penugasanAll.filter((p) => p.status === "tindak_lanjut")
      .length,
  };

  const rataRataSkor =
    totalSupervisi > 0
      ? Number(
          (
            hasilList.reduce((acc, h) => acc + h.skorTotal, 0) / totalSupervisi
          ).toFixed(1)
        )
      : 0;

  const aspectTotals = new Map<string, { sum: number; count: number }>();
  for (const h of hasilList) {
    try {
      const parsed: { aspek: string; skor: number }[] = JSON.parse(
        h.skorPerAspekJSON || "[]"
      );
      for (const item of parsed) {
        const cur = aspectTotals.get(item.aspek) || { sum: 0, count: 0 };
        cur.sum += Number(item.skor) || 0;
        cur.count += 1;
        aspectTotals.set(item.aspek, cur);
      }
    } catch {
      // ignore
    }
  }

  const radarAspek = Array.from(aspectTotals.entries()).map(([aspek, d]) => ({
    aspek,
    rataRata: d.count > 0 ? Math.round(d.sum / d.count) : 0,
    target: 85,
  }));

  const now = Date.now();
  const weeklyBuckets = [
    { minggu: "Minggu -3", jumlah: 0, sumSkor: 0 },
    { minggu: "Minggu -2", jumlah: 0, sumSkor: 0 },
    { minggu: "Minggu Lalu", jumlah: 0, sumSkor: 0 },
    { minggu: "Minggu Ini", jumlah: 0, sumSkor: 0 },
  ];

  for (const h of hasilList) {
    const diffDays = Math.floor(
      (now - new Date(h.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    );
    let idx = 3;
    if (diffDays > 21) idx = 0;
    else if (diffDays > 14) idx = 1;
    else if (diffDays > 7) idx = 2;
    weeklyBuckets[idx].jumlah += 1;
    weeklyBuckets[idx].sumSkor += h.skorTotal;
  }

  const trenMingguan = weeklyBuckets.map((b) => ({
    minggu: b.minggu,
    jumlahSupervisi: b.jumlah,
    rataSkor: b.jumlah > 0 ? Math.round(b.sumSkor / b.jumlah) : 0,
  }));

  return NextResponse.json({
    stats: {
      totalGuru,
      totalSupervisi,
      rataRataSkor,
      totalDisahkan,
      totalTindakLanjut,
      perangkatMenunggu: perangkatCount,
    },
    pipeline,
    radarAspek,
    trenMingguan,
    penugasanTerbaru: penugasanAll.slice(0, 8),
    recentHasil: hasilList.toReversed().slice(0, 5),
    recentLogs,
  });
}
