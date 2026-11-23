import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Refleksi Pasca-Observasi",
};

export default function GuruRefleksiLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
