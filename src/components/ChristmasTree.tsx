"use client";

import { motion } from "framer-motion";

interface GiftBoxConfig {
  id: number;
  label: string;
  boxColor: string;
  ribbonColor: string;
  positionClass: string;
  sizeClass: string;
}

const GIFT_BOXES: GiftBoxConfig[] = [
  {
    id: 1,
    label: "Golden Gift",
    boxColor: "from-[#D4AF37] to-[#9E7B19]",
    ribbonColor: "bg-[#FDFBF7]",
    positionClass: "left-[8%] bottom-2 sm:left-[12%]",
    sizeClass: "h-14 w-14 sm:h-16 sm:w-16",
  },
  {
    id: 2,
    label: "Emerald Gift",
    boxColor: "from-[#0D7A5F] to-[#064E3B]",
    ribbonColor: "bg-[#F5D061]",
    positionClass: "left-[26%] -bottom-1 sm:left-[28%]",
    sizeClass: "h-16 w-16 sm:h-[72px] sm:w-[72px]",
  },
  {
    id: 3,
    label: "Starlight Gift",
    boxColor: "from-[#1E3A5F] to-[#0F1F3A]",
    ribbonColor: "bg-[#F5D061]",
    positionClass: "left-1/2 -translate-x-1/2 -bottom-3",
    sizeClass: "h-[70px] w-[70px] sm:h-20 sm:w-20",
  },
  {
    id: 4,
    label: "Warm Snow Gift",
    boxColor: "from-[#FDFBF7] to-[#DFD7C3]",
    ribbonColor: "bg-[#064E3B]",
    positionClass: "right-[26%] -bottom-1 sm:right-[28%]",
    sizeClass: "h-16 w-16 sm:h-[72px] sm:w-[72px]",
  },
  {
    id: 5,
    label: "Royal Pine Gift",
    boxColor: "from-[#0B664F] to-[#053B2D]",
    ribbonColor: "bg-[#D4AF37]",
    positionClass: "right-[8%] bottom-2 sm:right-[12%]",
    sizeClass: "h-14 w-14 sm:h-16 sm:w-16",
  },
];

const FAIRY_LIGHTS = [
  { cx: 160, cy: 96, delay: "0s", color: "#F5D061" },
  { cx: 136, cy: 132, delay: "0.4s", color: "#FDFBF7" },
  { cx: 184, cy: 138, delay: "0.9s", color: "#F5D061" },
  { cx: 118, cy: 178, delay: "1.2s", color: "#F5D061" },
  { cx: 162, cy: 184, delay: "0.2s", color: "#FDFBF7" },
  { cx: 204, cy: 176, delay: "1.6s", color: "#F5D061" },
  { cx: 96, cy: 234, delay: "0.7s", color: "#FDFBF7" },
  { cx: 142, cy: 240, delay: "1.4s", color: "#F5D061" },
  { cx: 186, cy: 236, delay: "0.3s", color: "#F5D061" },
  { cx: 226, cy: 232, delay: "1.1s", color: "#FDFBF7" },
  { cx: 78, cy: 294, delay: "0.5s", color: "#F5D061" },
  { cx: 126, cy: 300, delay: "1.8s", color: "#FDFBF7" },
  { cx: 172, cy: 296, delay: "0.8s", color: "#F5D061" },
  { cx: 214, cy: 302, delay: "1.3s", color: "#FDFBF7" },
  { cx: 244, cy: 292, delay: "0.1s", color: "#F5D061" },
];

interface ChristmasTreeProps {
  onSelectGift: (giftLabel: string) => void;
}

export function ChristmasTree({ onSelectGift }: ChristmasTreeProps) {
  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center pt-2 pb-8 select-none">
      {/* Ambient radial tree glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-emerald-glow/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-4 left-1/2 h-32 w-32 -translate-x-1/2 rounded-full bg-gold/20 blur-2xl"
      />

      {/* Glowing Christmas Tree SVG */}
      <svg
        viewBox="0 0 320 390"
        className="relative z-10 h-auto w-full max-w-[330px] drop-shadow-[0_18px_35px_rgba(0,0,0,0.6)] sm:max-w-[370px]"
        role="img"
        aria-label="Glowing interactive Christmas tree"
      >
        <defs>
          <linearGradient id="pineTier1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#149A76" />
            <stop offset="100%" stopColor="#064E3B" />
          </linearGradient>
          <linearGradient id="pineTier2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F8263" />
            <stop offset="100%" stopColor="#053F30" />
          </linearGradient>
          <linearGradient id="pineTier3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0B6C52" />
            <stop offset="100%" stopColor="#043327" />
          </linearGradient>
          <linearGradient id="goldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF4C2" />
            <stop offset="50%" stopColor="#F5D061" />
            <stop offset="100%" stopColor="#C49A28" />
          </linearGradient>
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
          fill="url(#pineTier3)"
          stroke="rgba(212,175,55,0.22)"
          strokeWidth="1.5"
        />

        {/* Middle tier */}
        <path
          d="M160 128 L68 258 Q160 274 252 258 Z"
          fill="url(#pineTier2)"
          stroke="rgba(212,175,55,0.25)"
          strokeWidth="1.5"
        />

        {/* Top tier */}
        <path
          d="M160 56 L96 178 Q160 192 224 178 Z"
          fill="url(#pineTier1)"
          stroke="rgba(245,208,97,0.3)"
          strokeWidth="1.5"
        />

        {/* Golden garland swoops */}
        <path
          d="M114 152 Q160 176 206 150"
          fill="none"
          stroke="rgba(245,208,97,0.65)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M88 228 Q160 256 232 226"
          fill="none"
          stroke="rgba(245,208,97,0.6)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M62 302 Q160 332 258 300"
          fill="none"
          stroke="rgba(245,208,97,0.55)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Twinkling fairy lights */}
        {FAIRY_LIGHTS.map((light, idx) => (
          <g key={idx}>
            <circle
              cx={light.cx}
              cy={light.cy}
              r="8"
              fill={light.color}
              opacity="0.22"
              className="animate-twinkle"
              style={{ animationDelay: light.delay, transformOrigin: `${light.cx}px ${light.cy}px` }}
            />
            <circle
              cx={light.cx}
              cy={light.cy}
              r="3.8"
              fill={light.color}
              className="animate-twinkle"
              style={{ animationDelay: light.delay, transformOrigin: `${light.cx}px ${light.cy}px` }}
            />
          </g>
        ))}

        {/* Glowing Star Topper */}
        <polygon
          points="160,16 168,36 190,38 173,52 178,72 160,61 142,72 147,52 130,38 152,36"
          fill="url(#goldStar)"
          filter="url(#starGlow)"
        />
      </svg>

      {/* Interactive Clickable Gift Boxes */}
      <div className="relative z-20 -mt-12 h-24 w-full max-w-[360px] sm:max-w-[400px]">
        {GIFT_BOXES.map((gift, index) => (
          <motion.button
            key={gift.id}
            type="button"
            onClick={() => onSelectGift(gift.label)}
            aria-label={`Unwrap ${gift.label}`}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + index * 0.08, duration: 0.45 }}
            whileHover={{ scale: 1.12, y: -6 }}
            whileTap={{ scale: 0.94 }}
            className={`group absolute ${gift.positionClass} ${gift.sizeClass} cursor-pointer rounded-xl bg-gradient-to-br ${gift.boxColor} shadow-[0_10px_25px_rgba(0,0,0,0.55)] ring-1 ring-gold/50 transition-shadow hover:shadow-[0_0_24px_rgba(245,208,97,0.55)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-bright`}
          >
            {/* Lid top highlight */}
            <span className="absolute inset-x-0 top-0 h-3 rounded-t-xl bg-white/15" />
            {/* Vertical ribbon */}
            <span
              className={`absolute inset-y-0 left-1/2 w-2.5 -translate-x-1/2 ${gift.ribbonColor} opacity-90`}
            />
            {/* Horizontal ribbon */}
            <span
              className={`absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 ${gift.ribbonColor} opacity-90`}
            />
            {/* Bow */}
            <span className="absolute -top-2.5 left-1/2 flex -translate-x-1/2 gap-0.5">
              <span
                className={`h-3 w-3 -rotate-12 rounded-full ${gift.ribbonColor} shadow-sm`}
              />
              <span
                className={`h-3 w-3 rotate-12 rounded-full ${gift.ribbonColor} shadow-sm`}
              />
            </span>
          </motion.button>
        ))}
      </div>

      <p className="mt-4 text-center text-xs font-medium tracking-wide text-gold-bright/90 sm:text-sm">
        Tap any glowing gift box under the tree to unwrap it
      </p>
    </div>
  );
}
