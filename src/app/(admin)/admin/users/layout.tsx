import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Manajemen Akun Pengguna",
};

export default function AdminUsersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
