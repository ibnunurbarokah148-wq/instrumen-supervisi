import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession, getDashboardPathByRole } from "@/lib/auth";
import { SenseiMascot } from "@/components/SenseiMascot";
import {
  ShieldCheck,
  GraduationCap,
  Sparkles,
  ServerCog,
  FileCheck2,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

export default async function HomePage() {
  const session = await getSession();
  if (session) {
    redirect(getDashboardPathByRole(session.role));
  }

  return (
    <div className="min-h-[100dvh] bg-gradient-to-br from-slate-50 via-blue-50/40 to-emerald-50/30 flex flex-col justify-between p-6 sm:p-10">
      <header className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <SenseiMascot size="sm" mood="happy" />
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700 block">
              Permendikdasmen No. 1 Tahun 2026
            </span>
            <p className="font-display font-bold text-lg text-slate-900">
              GO SUPERVISI • Supervisi &amp; Evaluasi Akademik
            </p>
          </div>
        </div>
        <nav aria-label="Akses Portal" className="flex flex-wrap items-center gap-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-blue-700 text-white hover:bg-blue-800 shadow-sm transition"
          >
            Masuk GO SUPERVISI
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </nav>
      </header>

      <main id="main-content" className="max-w-6xl w-full mx-auto my-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 shadow-sm text-xs font-bold text-blue-800 mb-4">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            Arsitektur 3 Peran Resmi • AI Co-Evaluator • Berita Acara 2 Pihak • Bot WhatsApp
          </div>
          <div className="flex justify-center mb-4">
            <SenseiMascot size="lg" mood="cheer" decorative={false} />
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-slate-900 tracking-tight">
            Supervisi Akademik Terstandar, Realistis, dan Terintegrasi{" "}
            <span className="bg-gradient-to-r from-blue-700 to-emerald-700 bg-clip-text text-transparent">
              Asisten AI &amp; WhatsApp
            </span>
          </h1>
          <p className="text-slate-600 mt-3 text-base leading-relaxed max-w-2xl mx-auto">
            Mendukung siklus supervisi klinis sekolah secara utuh: Pra-Observasi
            &amp; Evaluasi Diri Guru, Verifikasi Perangkat &amp; Penilaian
            Kepala Sekolah berbantuan AI, Pengesahan Permanen Berita Acara 2
            Pihak, Refleksi Pasca-Observasi, dan administrasi server oleh Admin IT.
          </p>
        </div>

        <section aria-label="Tiga peran utama GO SUPERVISI" className="mb-8">
          <h2 className="visually-hidden">Tiga Peran Utama Ekosistem GO SUPERVISI</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                  <GraduationCap className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-700">
                  Peran 1 • Pendidik
                </span>
                <h3 className="font-bold text-lg text-slate-900 mt-1">
                  Guru (Subjek Supervisi)
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Mengunggah 6 berkas perangkat pembelajaran, mengajukan jadwal
                  supervisi, mengisi evaluasi diri rubrik 1–4, serta menulis
                  refleksi pasca-observasi &amp; progres RTL.
                </p>
              </div>
              <ul className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Workspace terisolasi khusus Guru (/guru)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-blue-700 shrink-0" aria-hidden="true" />
                  <span>Unduh PDF/Word Berita Acara resmi &amp; Bot WA</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white border-2 border-emerald-200 p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
                  <ShieldCheck className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                  Peran 2 • Supervisor Akademik
                </span>
                <h3 className="font-bold text-lg text-slate-900 mt-1">
                  Kepala Sekolah
                </h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Menetapkan penugasan &amp; jadwal supervisi, memverifikasi 6
                  perangkat ajar, menilai observasi kelas berbantuan AI
                  Co-Evaluator, mengesahkan laporan permanen, dan menetapkan RTL.
                </p>
              </div>
              <ul className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-700 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Dashboard Eksekutif Kepala Sekolah (/kepsek)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span>Berita Acara 2 Tanda Tangan (Guru &amp; Kepsek)</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 p-6 shadow-md flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-xl bg-slate-800 text-blue-400 flex items-center justify-center mb-4">
                  <ServerCog className="w-6 h-6" aria-hidden="true" />
                </div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400">
                  Peran 3 • Infrastruktur &amp; Tata Kelola
                </span>
                <h3 className="font-bold text-lg text-white mt-1">
                  Admin IT
                </h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                  Menjaga kestabilan server &amp; basis data SQLite, mengelola
                  akun pengguna 3 peran, memelihara template instrumen &amp;
                  bobot, konfigurasi API AI/Bot WhatsApp, serta audit trail.
                </p>
              </div>
              <ul className="mt-4 pt-4 border-t border-slate-800 space-y-1.5 text-xs text-slate-300 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Konsol Sistem &amp; Integrasi (/admin)</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                  <span>Pemisahan wewenang: Admin IT tidak menilai guru</span>
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section
          aria-label="Portal Masuk Terpadu"
          className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold mb-3">
              <FileCheck2 className="w-3.5 h-3.5" aria-hidden="true" />
              Single Sign-On Berbasis Peran (/login)
            </div>
            <h2 className="font-display font-bold text-2xl text-slate-900">
              Satu Gerbang Masuk untuk Guru, Kepala Sekolah &amp; Admin IT
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Masuk dengan akun sekolah Anda. Sistem otomatis mengarahkan ke
              workspace sesuai peran resmi Anda dengan isolasi rute dan API yang
              terlindungi.
            </p>
          </div>
          <Link
            href="/login"
            className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-sm shadow-sm transition"
          >
            Masuk ke GO SUPERVISI
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </section>
      </main>

      <footer className="max-w-6xl w-full mx-auto text-center text-xs text-slate-600">
        GO SUPERVISI • Sistem Informasi Supervisi &amp; Evaluasi Akademik Berbasis AI • Arsitektur 3 Peran (Guru, Kepala Sekolah, Admin IT)
      </footer>
    </div>
  );
}
