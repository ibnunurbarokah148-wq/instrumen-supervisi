"use client";

import React, { useEffect, useState } from "react";
import {
  Building2,
  FileText,
  Users,
  Save,
  CheckCircle2,
  Loader2,
} from "lucide-react";

interface ProfilSekolah {
  namaSekolah: string;
  npsn: string;
  akreditasi: string;
  alamat: string;
  kecamatan: string;
  kota: string;
  jenjang: string;
  emailSekolah: string;
  telepon: string;
  namaKepsek: string;
  nipKepsek: string;
}

interface DokumenTemplate {
  namaInstansi: string;
  subJudulInstansi: string;
  alamatInstansi: string;
  logoUrl?: string;
  warnaUtama: string;
  warnaAksen: string;
  kotaTandaTangan: string;
  namaSupervisor: string;
  nipSupervisor: string;
  jabatanSupervisor: string;
  isiTemplate: string;
}

interface GuruRosterItem {
  id: string;
  nama: string;
  email: string;
  nip: string | null;
  mapel: string | null;
  jabatan: string | null;
  aktif: boolean;
  _count: { penugasan: number };
}

export default function KepsekSekolahPage() {
  const [profil, setProfil] = useState<ProfilSekolah>({
    namaSekolah: "",
    npsn: "",
    akreditasi: "",
    alamat: "",
    kecamatan: "",
    kota: "",
    jenjang: "",
    emailSekolah: "",
    telepon: "",
    namaKepsek: "",
    nipKepsek: "",
  });
  const [template, setTemplate] = useState<DokumenTemplate>({
    namaInstansi: "",
    subJudulInstansi: "",
    alamatInstansi: "",
    logoUrl: "",
    warnaUtama: "#1d4ed8",
    warnaAksen: "#0f766e",
    kotaTandaTangan: "",
    namaSupervisor: "",
    nipSupervisor: "",
    jabatanSupervisor: "",
    isiTemplate: "",
  });
  const [guruList, setGuruList] = useState<GuruRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch("/api/kepsek/sekolah")
      .then((r) => r.json())
      .then((d) => {
        if (d.profilSekolah) setProfil(d.profilSekolah);
        if (d.dokumenTemplate) setTemplate(d.dokumenTemplate);
        setGuruList(d.guruList || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setToast("");
    try {
      const res = await fetch("/api/kepsek/sekolah", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profilSekolah: profil,
          dokumenTemplate: template,
        }),
      });
      const json = await res.json();
      if (res.ok) {
        setToast(json.message || "Profil sekolah & kop laporan berhasil disimpan.");
        setTimeout(() => setToast(""), 4500);
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center rounded-2xl bg-white border border-slate-200" role="status">
        <Loader2 className="w-6 h-6 motion-safe:animate-spin text-emerald-700 mx-auto" aria-hidden="true" />
        <p className="text-xs font-bold text-slate-600 mt-2">Memuat profil sekolah &amp; kop surat...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-emerald-700 mb-1">
          <Building2 className="w-4 h-4" aria-hidden="true" />
          Identitas Satuan Pendidikan &amp; Format Berita Acara 2 Pihak
        </div>
        <h2 className="font-display font-extrabold text-xl text-slate-900">
          Profil Sekolah, Kop Surat &amp; Pejabat Penandatangan
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-1">
          Atur identitas satuan pendidikan serta kop surat resmi untuk ekspor PDF/Word Berita Acara 2 pihak (Guru &amp; Kepala Sekolah).
        </p>
      </div>

      {toast && (
        <div role="status" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Building2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              1. Identitas Satuan Pendidikan
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label htmlFor="sch-nama" className="block font-bold text-slate-700 mb-1">Nama Sekolah</label>
                <input
                  id="sch-nama"
                  type="text"
                  required
                  value={profil.namaSekolah}
                  onChange={(e) => setProfil({ ...profil, namaSekolah: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-npsn" className="block font-bold text-slate-700 mb-1">NPSN</label>
                <input
                  id="sch-npsn"
                  type="text"
                  value={profil.npsn}
                  onChange={(e) => setProfil({ ...profil, npsn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-akreditasi" className="block font-bold text-slate-700 mb-1">Akreditasi &amp; Jenjang</label>
                <input
                  id="sch-akreditasi"
                  type="text"
                  value={`${profil.jenjang} / ${profil.akreditasi}`}
                  onChange={(e) => {
                    const parts = e.target.value.split("/").map((s) => s.trim());
                    setProfil({ ...profil, jenjang: parts[0] || "", akreditasi: parts[1] || "" });
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="sch-alamat" className="block font-bold text-slate-700 mb-1">Alamat Lengkap Sekolah</label>
                <input
                  id="sch-alamat"
                  type="text"
                  value={profil.alamat}
                  onChange={(e) => setProfil({ ...profil, alamat: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-email" className="block font-bold text-slate-700 mb-1">Email Sekolah</label>
                <input
                  id="sch-email"
                  type="email"
                  value={profil.emailSekolah}
                  onChange={(e) => setProfil({ ...profil, emailSekolah: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-telp" className="block font-bold text-slate-700 mb-1">Telepon</label>
                <input
                  id="sch-telp"
                  type="text"
                  value={profil.telepon}
                  onChange={(e) => setProfil({ ...profil, telepon: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-kepsek" className="block font-bold text-slate-700 mb-1">Nama Kepala Sekolah</label>
                <input
                  id="sch-kepsek"
                  type="text"
                  value={profil.namaKepsek}
                  onChange={(e) => setProfil({ ...profil, namaKepsek: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sch-nip" className="block font-bold text-slate-700 mb-1">NIP Kepala Sekolah</label>
                <input
                  id="sch-nip"
                  type="text"
                  value={profil.nipKepsek}
                  onChange={(e) => setProfil({ ...profil, nipKepsek: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <FileText className="w-4 h-4 text-blue-700" aria-hidden="true" />
              2. Kop Surat &amp; Pejabat Pengesahan PDF/Word
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label htmlFor="kop-instansi" className="block font-bold text-slate-700 mb-1">Baris 1 Kop (Dinas / Sekolah)</label>
                <input
                  id="kop-instansi"
                  type="text"
                  required
                  value={template.namaInstansi}
                  onChange={(e) => setTemplate({ ...template, namaInstansi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="kop-subjudul" className="block font-bold text-slate-700 mb-1">Baris 2 Subjudul Kop</label>
                <input
                  id="kop-subjudul"
                  type="text"
                  value={template.subJudulInstansi}
                  onChange={(e) => setTemplate({ ...template, subJudulInstansi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="kop-alamat" className="block font-bold text-slate-700 mb-1">Baris 3 Kontak &amp; Alamat Kop</label>
                <input
                  id="kop-alamat"
                  type="text"
                  value={template.alamatInstansi}
                  onChange={(e) => setTemplate({ ...template, alamatInstansi: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="kop-kota" className="block font-bold text-slate-700 mb-1">Kota Tanda Tangan</label>
                <input
                  id="kop-kota"
                  type="text"
                  value={template.kotaTandaTangan}
                  onChange={(e) => setTemplate({ ...template, kotaTandaTangan: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="kop-jabatan" className="block font-bold text-slate-700 mb-1">Jabatan Pengesah</label>
                <input
                  id="kop-jabatan"
                  type="text"
                  value={template.jabatanSupervisor}
                  onChange={(e) => setTemplate({ ...template, jabatanSupervisor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="kop-nama-sup" className="block font-bold text-slate-700 mb-1">Nama Penandatangan</label>
                <input
                  id="kop-nama-sup"
                  type="text"
                  value={template.namaSupervisor}
                  onChange={(e) => setTemplate({ ...template, namaSupervisor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
              <div>
                <label htmlFor="kop-nip-sup" className="block font-bold text-slate-700 mb-1">NIP Penandatangan</label>
                <input
                  id="kop-nip-sup"
                  type="text"
                  value={template.nipSupervisor}
                  onChange={(e) => setTemplate({ ...template, nipSupervisor: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
                />
              </div>
            </div>
          </section>
        </div>

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-bold text-sm uppercase tracking-wider text-slate-700">
              Pratinjau Kop Surat &amp; Blok Tanda Tangan (2 Pihak Resmi)
            </h3>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-4 h-4 motion-safe:animate-spin" aria-hidden="true" /> : <Save className="w-4 h-4" aria-hidden="true" />}
              Simpan Profil &amp; Kop Laporan
            </button>
          </div>

          <div className="border border-slate-300 rounded-xl p-5 bg-slate-50/70 space-y-5 text-xs">
            <div className="border-b-4 border-double border-slate-800 pb-3 text-center">
              <p className="font-bold text-sm uppercase">{template.namaInstansi || profil.namaSekolah}</p>
              <p className="font-bold text-blue-800">{template.subJudulInstansi}</p>
              <p className="text-slate-600">{template.alamatInstansi || profil.alamat}</p>
            </div>
            <div className="grid grid-cols-2 gap-6 pt-2 text-center">
              <div className="space-y-8">
                <div>
                  <div>Yang Disupervisi,</div>
                  <div className="font-bold">Guru Mata Pelajaran</div>
                </div>
                <div className="font-bold underline">[Nama Guru Terkait]</div>
              </div>
              <div className="space-y-8">
                <div>
                  <div>{template.kotaTandaTangan || "Kota"}, Tanggal Pengesahan</div>
                  <div className="font-bold">{template.jabatanSupervisor || "Kepala Sekolah"}</div>
                </div>
                <div>
                  <div className="font-bold underline">{template.namaSupervisor || profil.namaKepsek}</div>
                  <div>NIP. {template.nipSupervisor || profil.nipKepsek}</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </form>

      <section className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        <div className="p-4 border-b border-slate-100 flex items-center gap-2">
          <Users className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          <h3 className="font-display font-bold text-base text-slate-900">
            Daftar Tenaga Pendidik Sekolah ({guruList.length} Guru)
          </h3>
        </div>
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <caption className="visually-hidden">Direktori guru terdaftar di sekolah</caption>
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
              <th scope="col" className="p-3.5 font-bold">Nama &amp; Email</th>
              <th scope="col" className="p-3.5 font-bold">NIP</th>
              <th scope="col" className="p-3.5 font-bold">Mapel &amp; Jabatan</th>
              <th scope="col" className="p-3.5 font-bold text-center">Total Tugas</th>
              <th scope="col" className="p-3.5 font-bold">Status Akun</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {guruList.map((g) => (
              <tr key={g.id}>
                <td className="p-3.5">
                  <div className="font-bold text-slate-900">{g.nama}</div>
                  <div className="text-xs text-slate-600">{g.email}</div>
                </td>
                <td className="p-3.5 font-mono text-xs">{g.nip || "-"}</td>
                <td className="p-3.5">
                  <div className="font-semibold">{g.mapel || "-"}</div>
                  <div className="text-xs text-slate-600">{g.jabatan || "Guru"}</div>
                </td>
                <td className="p-3.5 text-center font-bold">{g._count.penugasan}</td>
                <td className="p-3.5">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${g.aktif ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}>
                    {g.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
