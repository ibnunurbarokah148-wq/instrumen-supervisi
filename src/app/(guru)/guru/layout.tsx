import type { Metadata } from "next";
import { GuruShell } from "@/components/GuruShell";

export const metadata: Metadata = {
  title: "Beranda Pendidik",
};

export default function GuruLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <GuruShell>{children}</GuruShell>;
}
