"use client";

import { motion } from "framer-motion";
import type {
  GiftRevealTarget,
  GiftStyleConfig,
  TreeConfig,
} from "@/types/giftglow";
import { mergeGiftStyle, mergeTreeConfig } from "@/lib/customization";

export interface TreeGiftItem {
  id: string;
  label: string;
  ownerName?: string;
  highlighted?: boolean;
  style?: Partial<GiftStyleConfig>;
  target?: GiftRevealTarget;
}

const DEFAULT_GIFTS: TreeGiftItem[] = [
  {
    id: "default-1",
    label: "Golden Gift",
    style: { wrapColor: "#D4AF37", ribbonColor: "#FDFBF7", bowStyle: "classic", pattern: "sparkle", glowEffect: true },
  },
  {
    id: "default-2",
    label: "Emerald Gift",
    style: { wrapColor: "#0D7A5F", ribbonColor: "#F5D061", bowStyle: "double", pattern: "stripes", glowEffect: true },
  },
  {
    id: "default-3",
    label: "Starlight Gift",
    style: { wrapColor: "#1E3A5F", ribbonColor: "#F5D061", bowStyle: "star", pattern: "dots", glowEffect: true },
  },
  {
    id: "default-4",
    label: "Warm Snow Gift",
    style: { wrapColor: "#B91C1C", ribbonColor: "#FDFBF7", bowStyle: "classic", pattern: "solid", glowEffect: true },
  },
  {
    id: "default-5",
    label: "Royal Pine Gift",
    style: { wrapColor: "#0B664F", ribbonColor: "#D4AF37", bowStyle: "double", pattern: "sparkle", glowEffect: true },
  },
];

const FAIRY_LIGHTS = [
  { cx: 160, cy: 96, delay: "0s" },
  { cx: 136, cy: 132, delay: "0.4s" },
  { cx: 184, cy: 138, delay: "0.9s" },
  { cx: 118, cy: 178, delay: "1.2s" },
  { cx: 162, cy: 184, delay: "0.2s" },
  { cx: 204, cy: 176, delay: "1.6s" },
  { cx: 96, cy: 234, delay: "0.7s" },
  { cx: 142, cy: 240, delay: "1.4s" },
  { cx: 186, cy: 236, delay: "0.3s" },
  { cx: 226, cy: 232, delay: "1.1s" },
  { cx: 78, cy: 294, delay: "0.5s" },
  { cx: 126, cy: 300, delay: "1.8s" },
  { cx: 172, cy: 296, delay: "0.8s" },
  { cx: 214, cy: 302, delay: "1.3s" },
  { cx: 244, cy: 292, delay: "0.1s" },
];

const ORNAMENTS = [
  { cx: 145, cy: 112 },
  { cx: 174, cy: 156 },
  { cx: 128, cy: 196 },
  { cx: 192, cy: 206 },
  { cx: 112, cy: 262 },
  { cx: 160, cy: 268 },
  { cx: 210, cy: 264 },
  { cx: 95, cy: 316 },
  { cx: 152, cy: 320 },
  { cx: 224, cy: 314 },
];

const STAR_FILLS: Record<TreeConfig["starStyle"], string> = {
  gold: "#F5D061",
  silver: "#E2E8F0",
  "warm-white": "#FDFBF7",
  ruby: "#F87171",
};

interface ChristmasTreeProps {
  config?: Partial<TreeConfig>;
  gifts?: TreeGiftItem[];
  onSelectGift: (gift: TreeGiftItem) => void;
  compact?: boolean;
}

export function ChristmasTree({
  config,
  gifts,
  onSelectGift,
  compact = false,
}: ChristmasTreeProps) {
  const merged = mergeTreeConfig(config);
  const items = gifts && gifts.length > 0 ? gifts : DEFAULT_GIFTS;

  const glowOpacity =
    merged.lightingIntensity === "radiant"
      ? 0.45
      : merged.lightingIntensity === "bright"
        ? 0.28
        : 0.14;

  const arrangementClass =
    merged.giftArrangement === "arched"
      ? "flex flex-wrap items-end justify-center gap-3 sm:gap-4"
      : merged.giftArrangement === "tiered"
        ? "grid grid-cols-3 sm:grid-cols-4 gap-3 justify-items-center"
        : "flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5";

  return (
    <div className="relative mx-auto flex w-full max-w-xl flex-col items-center pt-2 pb-4 select-none">
      {/* Ambient radial tree glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl transition-colors duration-500"
        style={{ backgroundColor: merged.treeColor, opacity: glowOpacity }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full blur-2xl"
        style={{
          backgroundColor: STAR_FILLS[merged.starStyle],
          opacity: glowOpacity,
        }}
      />

      {/* Glowing Christmas Tree SVG */}
      <svg
        viewBox="0 0 320 390"
        className={`relative z-10 h-auto w-full drop-shadow-[0_18px_35px_rgba(0,0,0,0.6)] ${
          compact ? "max-w-[230px]" : "max-w-[310px] sm:max-w-[350px]"
        }`}
        role="img"
        aria-label="Glowing interactive Christmas tree"
      >
        <defs>
          <filter id="starGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ground glow snow pad */}
        <ellipse cx="160" cy="364" rx="128" ry="18" fill="rgba(253,251,247,0.12)" />

        {/* Tree trunk */}
        <rect x="142" y="320" width="36" height="44" rx="6" fill="#4A2E1B" />

        {/* Bottom tier */}
        <path
          d="M160 198 L44 334 Q160 352 276 334 Z"
          fill={merged.treeColor}
          fillOpacity="0.82"
          stroke="rgba(212,175,55,0.25)"
          strokeWidth="1.5"
        />

        {/* Middle tier */}
        <path
          d="M160 128 L68 258 Q160 274 252 258 Z"
          fill={merged.treeColor}
          fillOpacity="0.92"
          stroke="rgba(212,175,55,0.28)"
          strokeWidth="1.5"
        />

        {/* Top tier */}
        <path
          d="M160 56 L96 178 Q160 192 224 178 Z"
          fill={merged.treeColor}
          stroke="rgba(245,208,97,0.35)"
          strokeWidth="1.5"
        />

        {/* Golden garland swoops */}
        <path
          d="M114 152 Q160 176 206 150"
          fill="none"
          stroke={merged.lightColor}
          strokeOpacity="0.55"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M88 228 Q160 256 232 226"
          fill="none"
          stroke={merged.lightColor}
          strokeOpacity="0.5"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M62 302 Q160 332 258 300"
          fill="none"
          stroke={merged.lightColor}
          strokeOpacity="0.45"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Ornaments */}
        {ORNAMENTS.map((orn, idx) => (
          <circle
            key={`orn-${idx}`}
            cx={orn.cx}
            cy={orn.cy}
            r="5.5"
            fill={merged.ornamentColor}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1"
          />
        ))}

        {/* Twinkling fairy lights */}
        {FAIRY_LIGHTS.map((light, idx) => (
          <g key={`light-${idx}`}>
            <circle
              cx={light.cx}
              cy={light.cy}
              r={merged.lightingIntensity === "radiant" ? 10 : 7.5}
              fill={merged.lightColor}
              opacity={glowOpacity}
              className="animate-twinkle"
              style={{
                animationDelay: light.delay,
                transformOrigin: `${light.cx}px ${light.cy}px`,
              }}
            />
            <circle
              cx={light.cx}
              cy={light.cy}
              r="3.8"
              fill={merged.lightColor}
              className="animate-twinkle"
              style={{
                animationDelay: light.delay,
                transformOrigin: `${light.cx}px ${light.cy}px`,
              }}
            />
          </g>
        ))}

        {/* Glowing Star Topper */}
        <polygon
          points="160,16 168,36 190,38 173,52 178,72 160,61 142,72 147,52 130,38 152,36"
          fill={STAR_FILLS[merged.starStyle]}
          filter="url(#starGlow)"
        />
      </svg>

      {/* Interactive Clickable Gift Boxes */}
      <div className={`relative z-20 -mt-6 w-full px-2 ${arrangementClass}`}>
        {items.map((gift, index) => {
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
                } ${
                  style.glowEffect
                    ? "shadow-[0_10px_24px_rgba(0,0,0,0.5),0_0_18px_rgba(245,208,97,0.3)] group-hover:shadow-[0_0_26px_rgba(245,208,97,0.65)]"
                    : "shadow-[0_10px_24px_rgba(0,0,0,0.5)]"
                }`}
                style={{
                  backgroundColor: style.wrapColor,
                  backgroundImage: patternBg,
                  backgroundSize: style.pattern === "dots" ? "10px 10px" : undefined,
                }}
              >
                {/* Lid highlight */}
                <span className="absolute inset-x-0 top-0 h-2.5 rounded-t-xl bg-white/15" />
                {/* Vertical ribbon */}
                <span
                  className="absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 opacity-90"
                  style={{ backgroundColor: style.ribbonColor }}
                />
                {/* Horizontal ribbon */}
                <span
                  className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 opacity-90"
                  style={{ backgroundColor: style.ribbonColor }}
                />
                {/* Bow */}
                <span className="absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5">
                  {style.bowStyle === "star" ? (
                    <span
                      className="text-sm leading-none drop-shadow"
                      style={{ color: style.ribbonColor }}
                    >
                      ★
                    </span>
                  ) : (
                    <>
                      <span
                        className="h-3 w-3 -rotate-12 rounded-full shadow-sm"
                        style={{ backgroundColor: style.ribbonColor }}
                      />
                      {style.bowStyle === "double" && (
                        <span
                          className="h-2.5 w-2.5 rounded-full shadow-sm"
                          style={{ backgroundColor: style.ribbonColor }}
                        />
                      )}
                      <span
                        className="h-3 w-3 rotate-12 rounded-full shadow-sm"
                        style={{ backgroundColor: style.ribbonColor }}
                      />
                    </>
                  )}
                </span>
                {/* Sparkle overlay */}
                {style.pattern === "sparkle" && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1.5 right-1.5 text-[10px] text-gold-bright"
                  >
                    ✦
                  </span>
                )}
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
          Tap any glowing gift box under the tree to unwrap it
        </p>
      )}
    </div>
  );
}
