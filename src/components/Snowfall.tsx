"use client";

interface Flake {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
}

// Deterministic snowflake positions so SSR and client hydration always match
const SNOWFLAKES: Flake[] = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.3 + (i % 3) * 1.7) % 100}%`,
  size: 3 + (i % 4) * 1.5,
  duration: `${8 + (i % 7) * 2.2}s`,
  delay: `${-((i * 1.3) % 12)}s`,
  opacity: 0.25 + (i % 4) * 0.15,
}));

export function Snowfall() {
  return (
    <div
      aria-hidden="true"
      className="snowfall-container pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {SNOWFLAKES.map((flake) => (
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
