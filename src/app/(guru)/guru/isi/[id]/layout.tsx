import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pengisian Instrumen Supervisi",
};

export default function GuruIsiDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
