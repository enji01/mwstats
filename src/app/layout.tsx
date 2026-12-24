import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MW Stats Localhost",
  description: "Kalkulator loadout dan katalog Modern Warships lokal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-[#0b111e] text-slate-50 antialiased">
        {children}
      </body>
    </html>
  );
}
