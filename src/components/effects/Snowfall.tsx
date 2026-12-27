"use client";

interface AuthFlake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  glow: boolean;
  desktopOnly: boolean;
}

// Deterministic, SSR-safe snowflakes with varied sizes, speeds, delays, and soft glow
const AUTH_SNOWFLAKES: AuthFlake[] = Array.from({ length: 30 }, (_, i) => ({
  id: i,
  left: `${(i * 3.4 + (i % 4) * 1.3) % 100}%`,
  size: 2.5 + (i % 4) * 1.4,
  duration: `${9 + (i % 6) * 2.4}s`,
  delay: `${-((i * 1.7) % 14)}s`,
  opacity: 0.22 + (i % 5) * 0.12,
  glow: i % 4 === 0,
  desktopOnly: i >= 16,
}));

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="snowfall-container pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {AUTH_SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`snowflake absolute -top-4 rounded-full bg-warm-white ${
            flake.desktopOnly ? "hidden sm:block" : "block"
          }`}
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            boxShadow: flake.glow
              ? "0 0 8px 1px rgba(253, 251, 247, 0.75), 0 0 14px rgba(245, 208, 97, 0.35)"
              : undefined,
          }}
        />
      ))}
    </div>
  );
}
