import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GiftGlow — Magical Christmas Gifting Experience",
  description:
    "Share your glowing Christmas tree with loved ones. Let them unwrap a gift box to reveal your GCash QR code, custom festive border, and a magical Christmas message.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased selection:bg-gold/30 selection:text-warm-white">
        {children}
      </body>
    </html>
  );
}
