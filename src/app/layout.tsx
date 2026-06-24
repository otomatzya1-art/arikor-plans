import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Arikor - ניהול פרויקטים",
  description: "מערכת ניהול פרויקטים",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl">
      <body className="antialiased bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
