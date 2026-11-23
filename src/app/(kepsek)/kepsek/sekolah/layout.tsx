import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profil Sekolah & Kop Surat",
};

export default function KepsekSekolahLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
