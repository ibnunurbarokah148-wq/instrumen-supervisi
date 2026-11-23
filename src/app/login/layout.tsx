import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Masuk SIPENA",
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
