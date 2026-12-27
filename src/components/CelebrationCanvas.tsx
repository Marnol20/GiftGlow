"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { OccasionId, TreeConfig } from "@/types/giftglow";
import { getOccasionConfig } from "@/lib/occasions";
import { mergeGiftStyle } from "@/lib/customization";
import { ChristmasTree, type TreeGiftItem } from "./ChristmasTree";

interface CelebrationCanvasProps {
  occasion?: OccasionId;
  occasionLabel?: string | null;
  config?: Partial<TreeConfig>;
  gifts?: TreeGiftItem[];
  onSelectGift: (gift: TreeGiftItem) => void;
  compact?: boolean;
}

function NewYearCountdown() {
  const [timeLeft, setTimeLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const nextYear = now.getFullYear() + 1;
      const target = new Date(nextYear, 0, 1, 0, 0, 0).getTime();
      const diff = Math.max(0, target - now.getTime());
      setTimeLeft({
        d: Math.floor(diff / (1000 * 60 * 60 * 24)),
        h: Math.floor((diff / (1000 * 60 * 60)) % 24),
        m: Math.floor((diff / (1000 * 60)) % 60),
        s: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: timeLeft.d },
    { label: "Hrs", value: timeLeft.h },
    { label: "Min", value: timeLeft.m },
    { label: "Sec", value: timeLeft.s },
  ];

  return (
    <div className="mb-4 flex items-center justify-center gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.label}
          className="flex min-w-[54px] flex-col items-center rounded-2xl border border-gold/40 bg-midnight/85 px-2.5 py-2 shadow-[0_0_18px_rgba(212,175,55,0.2)]"
        >
          <span className="font-display text-lg font-bold text-gold-bright sm:text-xl">
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="text-[9px] font-semibold tracking-wider text-warm-white/60 uppercase">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export function CelebrationCanvas({
  occasion = "christmas",
  occasionLabel,
  config,
  gifts = [],
  onSelectGift,
  compact = false,
}: CelebrationCanvasProps) {
  // Preserve existing Christmas tree experience 100% untouched
  if (occasion === "christmas") {
    return (
      <ChristmasTree
        config={config}
        gifts={gifts}
        onSelectGift={onSelectGift}
        compact={compact}
      />
    );
  }

  const occ = getOccasionConfig(occasion);
  const titleText =
    occasion === "custom" && occasionLabel?.trim()
      ? occasionLabel.trim()
      : occ.name;

  return (
    <div className="relative mx-auto flex w-full max-w-xl flex-col items-center pt-2 pb-4 select-none">
      {/* Occasion ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-8 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full blur-3xl opacity-30"
        style={{ backgroundColor: occ.primaryColor }}
      />

      {/* New Year Live Countdown */}
      {occ.centerpiece === "new-year" && !compact && <NewYearCountdown />}

      {/* Bespoke Occasion Centerpiece SVG */}
      <div
        className={`relative z-10 flex items-center justify-center ${
          compact ? "h-44 w-44" : "h-56 w-56 sm:h-64 sm:w-64"
        }`}
      >
        {occ.centerpiece === "birthday-cake" ? (
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Birthday cake centerpiece"
          >
            {/* Floating Balloons */}
            <ellipse cx="42" cy="70" rx="18" ry="22" fill="#EC4899" opacity="0.9" />
            <line x1="42" y1="92" x2="54" y2="145" stroke="#FDFBF7" strokeWidth="1.5" opacity="0.5" />
            <ellipse cx="198" cy="64" rx="18" ry="22" fill="#F5D061" opacity="0.9" />
            <line x1="198" y1="86" x2="184" y2="145" stroke="#FDFBF7" strokeWidth="1.5" opacity="0.5" />
            {/* Cake Plate */}
            <ellipse cx="120" cy="204" rx="84" ry="12" fill="rgba(253,251,247,0.22)" />
            {/* Bottom Cake Tier */}
            <rect x="54" y="142" width="132" height="58" rx="12" fill="#DB2777" stroke="#F5D061" strokeWidth="2" />
            <path d="M54 156 Q76 170 98 156 T142 156 T186 156" fill="none" stroke="#FDFBF7" strokeWidth="5" strokeLinecap="round" />
            {/* Top Cake Tier */}
            <rect x="76" y="96" width="88" height="48" rx="10" fill="#F472B6" stroke="#FDFBF7" strokeWidth="2" />
            {/* Candles */}
            {[96, 120, 144].map((x) => (
              <g key={x}>
                <rect x={x - 3} y="68" width="6" height="28" rx="2" fill="#FDFBF7" />
                <ellipse cx={x} cy="60" rx="5" ry="9" fill="#F5D061" className="animate-twinkle" />
              </g>
            ))}
          </svg>
        ) : occ.centerpiece === "new-year" ? (
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.6)]"
            role="img"
            aria-label="New Year fireworks centerpiece"
          >
            {/* Golden Fireworks Burst */}
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * 30 * Math.PI) / 180;
              const x2 = 120 + Math.cos(angle) * 78;
              const y2 = 115 + Math.sin(angle) * 78;
              return (
                <g key={i}>
                  <line
                    x1="120"
                    y1="115"
                    x2={x2}
                    y2={y2}
                    stroke="#F5D061"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                  <circle cx={x2} cy={y2} r="4.5" fill="#FDFBF7" className="animate-twinkle" />
                </g>
              );
            })}
            <circle cx="120" cy="115" r="34" fill="#0B1120" stroke="#F5D061" strokeWidth="3" />
            <text
              x="120"
              y="122"
              textAnchor="middle"
              fill="#F5D061"
              fontSize="22"
              fontWeight="800"
              fontFamily="Georgia, serif"
            >
              2027
            </text>
          </svg>
        ) : occ.centerpiece === "wedding" ? (
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Wedding rings centerpiece"
          >
            <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(212,175,55,0.35)" strokeWidth="2" strokeDasharray="6 6" />
            <circle cx="98" cy="124" r="42" fill="none" stroke="#F5D061" strokeWidth="8" />
            <circle cx="142" cy="124" r="42" fill="none" stroke="#FDFBF7" strokeWidth="8" />
            <polygon points="120,44 128,60 120,76 112,60" fill="#FDFBF7" className="animate-twinkle" />
          </svg>
        ) : occ.centerpiece === "graduation" ? (
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Graduation cap centerpiece"
          >
            {/* Mortarboard Cap */}
            <polygon points="120,46 210,92 120,138 30,92" fill="#1E3A8A" stroke="#F5D061" strokeWidth="3" />
            <path d="M68 112 L68 152 Q120 176 172 152 L172 112" fill="#172554" stroke="#F5D061" strokeWidth="2.5" />
            {/* Gold Tassel */}
            <line x1="120" y1="92" x2="188" y2="122" stroke="#F5D061" strokeWidth="3.5" />
            <line x1="188" y1="122" x2="188" y2="168" stroke="#F5D061" strokeWidth="3.5" />
            <circle cx="188" cy="172" r="7" fill="#F5D061" />
          </svg>
        ) : occ.centerpiece === "anniversary" ? (
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_14px_28px_rgba(0,0,0,0.55)]"
            role="img"
            aria-label="Romantic heart centerpiece"
          >
            <circle cx="120" cy="120" r="88" fill="none" stroke={occ.secondaryColor} strokeWidth="2" opacity="0.45" />
            <path
              d="M120 184 C120 184 52 140 52 92 C52 66 72 48 96 48 C110 48 120 58 120 68 C120 58 130 48 144 48 C168 48 188 66 188 92 C188 140 120 184 120 184 Z"
              fill={occ.primaryColor}
              stroke="#F5D061"
              strokeWidth="3"
            />
          </svg>
        ) : (
          <div
            className="flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 border-gold/60 bg-midnight/80 shadow-[0_0_40px_rgba(212,175,55,0.28)]"
          >
            <span className="text-6xl" aria-hidden="true">
              {occ.emoji}
            </span>
            <span className="mt-2 max-w-[130px] truncate text-xs font-bold tracking-wide text-gold-bright uppercase">
              {titleText}
            </span>
          </div>
        )}
      </div>

      {/* Universal Interactive Gift Boxes */}
      <div className="relative z-20 mt-2 flex w-full flex-wrap items-center justify-center gap-3 px-2">
        {gifts.map((gift, index) => {
          const style = mergeGiftStyle(gift.style);
          const patternBg =
            style.pattern === "stripes"
              ? "repeating-linear-gradient(45deg, rgba(255,255,255,0.14) 0px, rgba(255,255,255,0.14) 5px, transparent 5px, transparent 10px)"
              : style.pattern === "dots"
                ? "radial-gradient(rgba(255,255,255,0.28) 2px, transparent 2px)"
                : "none";

          return (
            <motion.button
              key={gift.id}
              type="button"
              onClick={() => onSelectGift(gift)}
              aria-label={`Unwrap ${gift.ownerName ? `${gift.ownerName}'s gift` : gift.label}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.35 }}
              whileHover={{ scale: 1.1, y: -5 }}
              whileTap={{ scale: 0.94 }}
              className="group relative flex flex-col items-center focus-visible:outline-none"
            >
              <div
                className={`relative ${compact ? "h-14 w-14" : "h-16 w-16 sm:h-[72px] sm:w-[72px]"} cursor-pointer rounded-xl transition-shadow ${
                  gift.highlighted
                    ? "ring-2 ring-gold-bright shadow-[0_0_24px_rgba(245,208,97,0.7)]"
                    : "ring-1 ring-gold/50"
                }`}
                style={{
                  backgroundColor: style.wrapColor,
                  backgroundImage: patternBg,
                  backgroundSize: style.pattern === "dots" ? "10px 10px" : undefined,
                }}
              >
                <span className="absolute inset-x-0 top-0 h-2.5 rounded-t-xl bg-white/15" />
                <span
                  className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 opacity-90"
                  style={{ backgroundColor: style.ribbonColor }}
                />
                <span
                  className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 opacity-90"
                  style={{ backgroundColor: style.ribbonColor }}
                />
                <span className="absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5">
                  <span
                    className="h-3 w-3 -rotate-12 rounded-full shadow-sm"
                    style={{ backgroundColor: style.ribbonColor }}
                  />
                  <span
                    className="h-3 w-3 rotate-12 rounded-full shadow-sm"
                    style={{ backgroundColor: style.ribbonColor }}
                  />
                </span>
              </div>

              {gift.ownerName && (
                <span
                  className={`mt-1.5 max-w-[92px] truncate rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    gift.highlighted
                      ? "bg-gold text-midnight ring-1 ring-gold-bright"
                      : "bg-midnight/85 text-warm-white/90 ring-1 ring-gold/25"
                  }`}
                >
                  {gift.ownerName}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {!compact && (
        <p className="mt-4 text-center text-xs font-medium tracking-wide text-gold-bright/90 sm:text-sm">
          Tap any glowing gift box to unwrap a {titleText.toLowerCase()} surprise
        </p>
      )}
    </div>
  );
}
