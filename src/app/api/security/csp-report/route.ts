import { NextRequest, NextResponse } from "next/server";

/**
 * Penerima laporan pelanggaran CSP / Reporting API (Phase 2 Security Monitoring).
 * Menyerap laporan browser dan membuang parameter sensitif sebelum dikembalikan.
 */
export async function POST(req: NextRequest) {
  try {
    await req.text();
  } catch {
    // Abaikan payload rusak dari klien/ekstensi
  }
  return new NextResponse(null, { status: 204 });
}
