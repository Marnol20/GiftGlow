import type { Metadata } from "next";
import { ChristmasMusicPlayer } from "@/components/ChristmasMusicPlayer";
import "./globals.css";

export const metadata: Metadata = {
  title: "GiftGlow — Magical Christmas Gifting Experience",
  description:
    "Share your glowing Christmas tree with loved ones. Let them unwrap a gift box to reveal your payment QR code, custom festive border, and a magical Christmas message.",
  icons: {
    icon: "/icon.jpg",
    apple: "/icon.jpg",
  },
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
        <ChristmasMusicPlayer />
      </body>
    </html>
  );
}
