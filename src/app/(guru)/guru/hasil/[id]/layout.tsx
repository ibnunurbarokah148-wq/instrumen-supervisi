import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Detail Hasil Supervisi",
};

export default function GuruHasilDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
