import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk Portal Pimpinan & Admin",
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
