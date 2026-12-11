import type { Metadata, Viewport } from "next";
import { Nunito, Poppins } from "next/font/google";
import { FormValidationSync } from "@/components/FormValidationSync";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

export const metadata: Metadata = {
  title: {
    default:
      "GO SUPERVISI • Sistem Informasi Supervisi & Evaluasi Akademik Berbasis AI",
    template: "%s | GO SUPERVISI",
  },
  description:
    "Platform Supervisi Akademik End-to-End (Guru, Kepala Sekolah, Admin IT) terintegrasi Asisten AI Co-Evaluator & Bot WhatsApp",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${nunito.variable} ${poppins.variable}`}>
      <body className="font-sans min-h-[100dvh]">
        <FormValidationSync />
        {children}
      </body>
    </html>
  );
}
