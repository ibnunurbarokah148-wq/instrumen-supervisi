import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rapor, RTL & Ekspor Massal",
};

export default function KepsekPengesahanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
