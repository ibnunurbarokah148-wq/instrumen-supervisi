import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Database, Integrasi & Darurat",
};

export default function AdminDatabaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
