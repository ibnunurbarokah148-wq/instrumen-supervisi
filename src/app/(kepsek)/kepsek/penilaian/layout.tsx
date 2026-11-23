import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Penilaian Observasi & Pengesahan",
};

export default function KepsekPenilaianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
