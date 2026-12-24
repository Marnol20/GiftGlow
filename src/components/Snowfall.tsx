"use client";

import type { TreeConfig } from "@/types/giftglow";

interface Flake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

const ALL_SNOWFLAKES: Flake[] = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: `${(i * 2.7 + (i % 3) * 1.9) % 100}%`,
  size: 3 + (i % 4) * 1.4,
  duration: `${7 + (i % 7) * 2}s`,
  delay: `${-((i * 1.1) % 12)}s`,
  opacity: 0.25 + (i % 4) * 0.15,
}));

interface SnowfallProps {
  intensity?: TreeConfig["snowIntensity"];
}

export function Snowfall({ intensity = "gentle" }: SnowfallProps) {
  if (intensity === "off") return null;

  const count = intensity === "blizzard" ? 40 : 20;
  const flakes = ALL_SNOWFLAKES.slice(0, count);

  return (
    <div
      aria-hidden="true"
      className="snowfall-container pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake absolute -top-4 rounded-full bg-warm-white"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
