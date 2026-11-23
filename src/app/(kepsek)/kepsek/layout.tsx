import type { Metadata } from "next";
import { KepsekShell } from "@/components/KepsekShell";

export const metadata: Metadata = {
  title: "Beranda Kepala Sekolah",
};

export default function KepsekLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <KepsekShell>{children}</KepsekShell>;
}
