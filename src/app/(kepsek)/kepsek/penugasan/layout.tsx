import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Penugasan & Jadwal Supervisi",
};

export default function KepsekPenugasanLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
