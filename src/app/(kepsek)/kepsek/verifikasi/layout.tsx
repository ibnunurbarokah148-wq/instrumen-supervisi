import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Verifikasi Perangkat Pembelajaran",
};

export default function KepsekVerifikasiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
