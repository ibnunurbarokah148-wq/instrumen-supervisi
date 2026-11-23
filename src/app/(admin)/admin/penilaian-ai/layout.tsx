import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rubrik & Prompt AI",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
