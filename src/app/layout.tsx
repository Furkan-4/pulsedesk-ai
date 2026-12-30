import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PulseDesk AI — Support, Content & Reporting SaaS",
  description:
    "Bilingual (EN/TR) AI-powered customer support, content studio, and executive reporting SaaS dashboard running in a secure zero-risk sandbox.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased min-h-screen">{children}</body>
    </html>
  );
}
