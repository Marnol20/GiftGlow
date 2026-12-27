"use client";

import type { PaymentPlatformId, QrBorderStyle } from "@/types/giftglow";
import { getPaymentPlatform } from "@/lib/constants";
import { Sparkles, Snowflake, Star } from "lucide-react";

interface QrBorderFrameProps {
  qrImageUrl: string;
  borderStyle: QrBorderStyle;
  nickname: string;
  paymentPlatform?: PaymentPlatformId;
  isDemo?: boolean;
  size?: "sm" | "md";
}

const BORDER_STYLES: Record<
  QrBorderStyle,
  {
    outerClass: string;
    innerAccent: string;
    label: string;
  }
> = {
  "golden-wreath": {
    outerClass:
      "bg-gradient-to-br from-[#F5D061] via-[#D4AF37] to-[#9A741C] shadow-[0_0_32px_rgba(212,175,55,0.45)]",
    innerAccent: "ring-2 ring-[#FDFBF7]/70",
    label: "Golden Wreath",
  },
  "emerald-ribbon": {
    outerClass:
      "bg-gradient-to-br from-[#0D7A5F] via-[#064E3B] to-[#043628] ring-2 ring-[#D4AF37] shadow-[0_0_32px_rgba(13,122,95,0.5)]",
    innerAccent: "ring-2 ring-[#F5D061]/80",
    label: "Emerald Ribbon",
  },
  "starlight-gold": {
    outerClass:
      "bg-gradient-to-br from-[#1B2B4B] via-[#0B1120] to-[#162440] ring-2 ring-[#F5D061] shadow-[0_0_35px_rgba(245,208,97,0.35)]",
    innerAccent: "ring-1 ring-[#F5D061]/60",
    label: "Starlight Gold",
  },
  "frosted-holly": {
    outerClass:
      "bg-gradient-to-br from-[#FDFBF7] via-[#E8E2D2] to-[#D4AF37] shadow-[0_0_32px_rgba(253,251,247,0.3)]",
    innerAccent: "ring-2 ring-[#064E3B]/70",
    label: "Frosted Holly",
  },
};

export function QrBorderFrame({
  qrImageUrl,
  borderStyle,
  nickname,
  paymentPlatform = "gcash",
  isDemo = false,
  size = "md",
}: QrBorderFrameProps) {
  const style = BORDER_STYLES[borderStyle] ?? BORDER_STYLES["golden-wreath"];
  const platform = getPaymentPlatform(paymentPlatform);

  // Automatically adapts frame proportions to square, portrait (GCash/Maya), or landscape QRs
  // while preserving natural aspect ratio, quiet zone, and responsive bounds.
  const imgBoundsClass =
    size === "sm"
      ? "max-h-[260px] max-w-[210px] min-h-[140px] min-w-[140px]"
      : "max-h-[340px] max-w-[270px] sm:max-h-[370px] sm:max-w-[300px] min-h-[160px] min-w-[160px]";

  return (
    <div className="relative inline-flex max-w-full flex-col items-center">
      {/* Decorative outer border automatically hugs the QR's natural proportions */}
      <div
        className={`relative inline-flex items-center justify-center rounded-3xl p-3 sm:p-3.5 transition-all duration-300 ${style.outerClass}`}
      >
        {/* Corner festive accents positioned outside the quiet zone */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 -left-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-midnight text-gold-bright shadow-md ring-1 ring-gold/60"
        >
          {borderStyle === "frosted-holly" ? (
            <Snowflake className="h-3.5 w-3.5" />
          ) : borderStyle === "starlight-gold" ? (
            <Star className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Sparkles className="h-3.5 w-3.5" />
          )}
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2.5 -right-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-midnight text-gold-bright shadow-md ring-1 ring-gold/60"
        >
          {borderStyle === "frosted-holly" ? (
            <Snowflake className="h-3.5 w-3.5" />
          ) : (
            <Star className="h-3.5 w-3.5 fill-current" />
          )}
        </span>

        {/* Crisp pure-white quiet zone that wraps tightly around any aspect ratio */}
        <div
          className={`flex items-center justify-center rounded-2xl bg-white p-3.5 sm:p-4 shadow-inner ${style.innerAccent}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrImageUrl}
            alt={`${nickname}'s ${platform.name} QR Code`}
            className={`block h-auto w-auto rounded-lg object-contain ${imgBoundsClass}`}
            loading="eager"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-midnight-light/90 px-3 py-1 text-xs font-semibold text-warm-white">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: platform.accentColor }}
          />
          {platform.name}
        </span>
        <span className="text-xs font-medium text-warm-white/65">
          {style.label}
        </span>
        {isDemo && (
          <span className="rounded-full bg-gold/20 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-gold-bright uppercase">
            Sample QR Only
          </span>
        )}
      </div>
    </div>
  );
}
