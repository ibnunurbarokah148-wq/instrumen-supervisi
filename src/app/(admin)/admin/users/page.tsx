"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Upload,
  Pencil,
  Trash2,
  Search,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import { ModalDialog } from "@/components/ModalDialog";
import { ConfirmDialog } from "@/components/ConfirmDialog";

interface UserRow {
  id: string;
  nama: string;
  email: string;
  nip?: string | null;
  role: "guru" | "kepala_sekolah" | "admin";
  jabatan?: string | null;
  unitKerja?: string | null;
  nomorWA?: string | null;
  mapel?: string | null;
  aktif: boolean;
  lastLoginAt?: string | null;
  _count: { penugasan: number; perangkat: number };
}

function getRoleBadge(role: string) {
  if (role === "kepala_sekolah") {
    return { label: "Kepala Sekolah", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" };
  }
  if (role === "admin") {
    return { label: "Admin IT", cls: "bg-slate-900 text-white border-slate-900" };
  }
  return { label: "Guru", cls: "bg-blue-100 text-blue-800 border-blue-200" };
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("semua");
  const [query, setQuery] = useState("");
  const [notif, setNotif] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [editTarget, setEditTarget] = useState<UserRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UserRow | null>(null);

  // Add / Edit form state
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [nip, setNip] = useState("");
  const [role, setRole] = useState<"guru" | "kepala_sekolah" | "admin">("guru");
  const [jabatan, setJabatan] = useState("");
  const [unitKerja, setUnitKerja] = useState("SDN 01 Menteng Jakarta");
  const [mapel, setMapel] = useState("");
  const [nomorWA, setNomorWA] = useState("");
  const [password, setPassword] = useState("");
  const [aktif, setAktif] = useState(true);

  const [csvText, setCsvText] = useState(
    "nama,email,nip,mapel,nomorWA,password\nRina Melati S.Pd.,rina@sekolah.sch.id,199201012020122001,Matematika,6281234567899,guru123"
  );
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      const d = await res.json();
      setUsers(d.users || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const openAdd = () => {
    setNama("");
    setEmail("");
    setNip("");
    setRole("guru");
    setJabatan("");
    setUnitKerja("SDN 01 Menteng Jakarta");
    setMapel("");
    setNomorWA("");
    setPassword("");
    setShowAddModal(true);
  };

  const openEdit = (u: UserRow) => {
    setEditTarget(u);
    setNama(u.nama);
    setEmail(u.email);
    setNip(u.nip || "");
    setRole(u.role);
    setJabatan(u.jabatan || "");
    setUnitKerja(u.unitKerja || "");
    setMapel(u.mapel || "");
    setNomorWA(u.nomorWA || "");
    setAktif(u.aktif);
    setPassword("");
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotif(null);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email,
          nip,
          role,
          jabatan,
          unitKerja,
          mapel,
          nomorWA,
          password: password || "guru123",
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menambah akun.");
      setShowAddModal(false);
      setNotif({ type: "ok", text: json.message || "Akun berhasil dibuat." });
      await loadUsers();
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal menambah akun." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setSubmitting(true);
    setNotif(null);
    try {
      const res = await fetch(`/api/admin/users/${editTarget.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          email,
          nip,
          role,
          jabatan,
          unitKerja,
          mapel,
          nomorWA,
          aktif,
          ...(password.trim().length >= 4 ? { newPassword: password.trim() } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal memperbarui akun.");
      setEditTarget(null);
      setNotif({ type: "ok", text: json.message || "Akun berhasil diperbarui." });
      await loadUsers();
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal memperbarui akun." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    setSubmitting(true);
    setNotif(null);
    try {
      const res = await fetch(`/api/admin/users/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal menghapus akun.");
      setDeleteTarget(null);
      setNotif({ type: "ok", text: json.message || "Akun dihapus." });
      await loadUsers();
    } catch (err: unknown) {
      setDeleteTarget(null);
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal menghapus." });
    } finally {
      setSubmitting(false);
    }
  };

  const handleImportCsv = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setNotif(null);
    try {
      const lines = csvText
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      const dataLines = lines[0]?.toLowerCase().startsWith("nama,") ? lines.slice(1) : lines;
      const rows = dataLines.map((line) => {
        const [rNama, rEmail, rNip, rMapel, rWa, rPass] = line.split(",").map((s) => s?.trim() || "");
        return { nama: rNama, email: rEmail, nip: rNip, mapel: rMapel, nomorWA: rWa, password: rPass };
      });
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "import_csv", rows }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal impor CSV.");
      setShowCsvModal(false);
      setNotif({ type: "ok", text: json.message || "Impor CSV berhasil." });
      await loadUsers();
    } catch (err: unknown) {
      setNotif({ type: "err", text: err instanceof Error ? err.message : "Gagal impor CSV." });
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchRole = roleFilter === "semua" || u.role === roleFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      u.nama.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.nip || "").toLowerCase().includes(q) ||
      (u.mapel || "").toLowerCase().includes(q);
    return matchRole && matchQuery;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-blue-700 mb-1">
            <Users className="w-4 h-4" aria-hidden="true" />
            Administrasi Identitas &amp; Hak Akses (RBAC 3 Peran)
          </div>
          <h2 className="font-display font-extrabold text-xl text-slate-900">
            Manajemen Akun Pengguna (Guru, Kepala Sekolah, Admin IT)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Tambah akun baru, aktifkan pendaftaran mandiri guru, ubah peran, atau reset kata sandi pengguna secara terpusat.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCsvModal(true)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Upload className="w-4 h-4 text-blue-700" aria-hidden="true" />
            Impor CSV Guru
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Pengguna
          </button>
        </div>
      </div>

      {notif && (
        <div
          role={notif.type === "err" ? "alert" : "status"}
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
            notif.type === "ok"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {notif.type === "ok" ? <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" /> : <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{notif.text}</span>
        </div>
      )}

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div role="group" aria-label="Filter peran akun" className="flex flex-wrap gap-1.5">
          {[
            { k: "semua", l: `Semua (${users.length})` },
            { k: "guru", l: "Guru" },
            { k: "kepala_sekolah", l: "Kepala Sekolah" },
            { k: "admin", l: "Admin IT" },
          ].map((tab) => (
            <button
              key={tab.k}
              type="button"
              aria-pressed={roleFilter === tab.k}
              onClick={() => setRoleFilter(tab.k)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                roleFilter === tab.k
                  ? "bg-blue-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {tab.l}
            </button>
          ))}
        </div>

        <search className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="search"
            aria-label="Cari pengguna"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama, email, NIP..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </search>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-600" role="status">
            <Loader2 className="w-6 h-6 motion-safe:animate-spin text-blue-700 mx-auto mb-2" aria-hidden="true" />
            Memuat daftar pengguna...
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <caption className="visually-hidden">Daftar Pengguna GO SUPERVISI 3 Peran</caption>
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-600">
                <th scope="col" className="p-3.5 font-bold">Nama &amp; Email</th>
                <th scope="col" className="p-3.5 font-bold">Peran</th>
                <th scope="col" className="p-3.5 font-bold">NIP / Mapel</th>
                <th scope="col" className="p-3.5 font-bold">Status</th>
                <th scope="col" className="p-3.5 font-bold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((u) => {
                const badge = getRoleBadge(u.role);
                return (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="p-3.5">
                      <div className="font-bold text-slate-900">{u.nama}</div>
                      <div className="text-xs text-slate-600">{u.email}</div>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${badge.cls}`}>
                        {badge.label}
                      </span>
                    </td>
                    <td className="p-3.5 text-xs">
                      <div className="font-mono">{u.nip || "-"}</div>
                      <div className="text-slate-600">{u.mapel || u.jabatan || "-"}</div>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${u.aktif ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"}`}>
                        {u.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(u)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(u)}
                          aria-label={`Hapus akun ${u.nama}`}
                          className="p-1.5 rounded-lg text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal Tambah / Edit Pengguna */}
      <ModalDialog
        open={showAddModal || Boolean(editTarget)}
        onClose={() => {
          setShowAddModal(false);
          setEditTarget(null);
        }}
        titleId="modal-user-form-title"
        className="max-w-lg p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 id="modal-user-form-title" className="font-display font-bold text-lg text-slate-900">
            {editTarget ? `Edit Akun — ${editTarget.nama}` : "Tambah Pengguna Baru (3 Peran)"}
          </h2>
          <button
            type="button"
            onClick={() => {
              setShowAddModal(false);
              setEditTarget(null);
            }}
            aria-label="Tutup modal pengguna"
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={editTarget ? handleUpdateUser : handleCreateUser} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="usr-nama" className="block font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar</label>
              <input id="usr-nama" required type="text" value={nama} onChange={(e) => setNama(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div>
              <label htmlFor="usr-email" className="block font-bold text-slate-700 mb-1">Email</label>
              <input id="usr-email" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div>
              <label htmlFor="usr-role" className="block font-bold text-slate-700 mb-1">Peran Sistem (RBAC)</label>
              <select
                id="usr-role"
                value={role}
                onChange={(e) => setRole(e.target.value as "guru" | "kepala_sekolah" | "admin")}
                className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm bg-white"
              >
                <option value="guru">Guru</option>
                <option value="kepala_sekolah">Kepala Sekolah</option>
                <option value="admin">Admin IT</option>
              </select>
            </div>
            <div>
              <label htmlFor="usr-nip" className="block font-bold text-slate-700 mb-1">NIP</label>
              <input id="usr-nip" type="text" value={nip} onChange={(e) => setNip(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div>
              <label htmlFor="usr-mapel" className="block font-bold text-slate-700 mb-1">Mata Pelajaran / Bidang</label>
              <input id="usr-mapel" type="text" value={mapel} onChange={(e) => setMapel(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div>
              <label htmlFor="usr-jabatan" className="block font-bold text-slate-700 mb-1">Jabatan</label>
              <input id="usr-jabatan" type="text" value={jabatan} onChange={(e) => setJabatan(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div>
              <label htmlFor="usr-wa" className="block font-bold text-slate-700 mb-1">Nomor WA (628...)</label>
              <input id="usr-wa" type="tel" value={nomorWA} onChange={(e) => setNomorWA(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="usr-pass" className="block font-bold text-slate-700 mb-1">
                {editTarget ? "Reset Kata Sandi Baru (Kosongkan jika tidak diubah)" : "Kata Sandi Awal (min. 4 karakter)"}
              </label>
              <input
                id="usr-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={editTarget ? "Opsional — isi untuk mereset password" : "Default: guru123"}
                className="w-full px-3 py-2 rounded-xl border border-slate-400 text-sm"
              />
            </div>
          </div>

          {editTarget && (
            <label className="flex items-center gap-2 font-bold text-slate-800 cursor-pointer pt-1">
              <input type="checkbox" checked={aktif} onChange={(e) => setAktif(e.target.checked)} className="rounded" />
              Akun Aktif (Dapat masuk ke sistem GO SUPERVISI)
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowAddModal(false);
                setEditTarget(null);
              }}
              className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold"
            >
              {submitting ? "Menyimpan..." : editTarget ? "Simpan Perubahan" : "Buat Akun"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal Impor CSV Guru */}
      <ModalDialog
        open={showCsvModal}
        onClose={() => setShowCsvModal(false)}
        titleId="modal-csv-guru-title"
        className="max-w-lg p-6 space-y-4"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 id="modal-csv-guru-title" className="font-display font-bold text-lg text-slate-900">
            Impor Massal Akun Guru via CSV
          </h2>
          <button
            type="button"
            onClick={() => setShowCsvModal(false)}
            aria-label="Tutup modal impor CSV"
            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <form onSubmit={handleImportCsv} className="space-y-3 text-xs">
          <p className="text-slate-600">Format kolom: <code>nama,email,nip,mapel,nomorWA,password</code></p>
          <textarea
            rows={5}
            aria-label="Data CSV akun guru"
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3 rounded-xl border border-slate-400 font-mono text-xs"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowCsvModal(false)} className="px-4 py-2 rounded-xl border border-slate-300 font-bold text-slate-700">
              Batal
            </button>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold">
              {submitting ? "Mengimpor..." : "Impor Akun Guru"}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteUser}
        title="Hapus Akun Pengguna?"
        message={
          deleteTarget
            ? `Akun ${deleteTarget.nama} (${deleteTarget.email}) beserta seluruh data terkaitnya akan dihapus permanen.`
            : ""
        }
        confirmLabel="Ya, Hapus Akun"
        destructive
      />
    </div>
  );
}
