"use client";

import { useEffect, useState } from "react";
import { Music, Pause, Play, Volume2 } from "lucide-react";
import { christmasMusic } from "@/lib/christmasMusic";

const VOLUME_STORAGE_KEY = "giftglow_music_volume";

export function ChristmasMusicPlayer() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOLUME_STORAGE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (!Number.isNaN(parsed) && parsed >= 0.05 && parsed <= 1) {
          setVolume(parsed);
          christmasMusic.setVolume(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
    setIsPlaying(christmasMusic.isPlaying());
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      christmasMusic.stop();
      setIsPlaying(false);
    } else {
      christmasMusic.setVolume(volume);
      const started = christmasMusic.start();
      setIsPlaying(started);
    }
  };

  const handleVolumeChange = (next: number) => {
    setVolume(next);
    christmasMusic.setVolume(next);
    try {
      localStorage.setItem(VOLUME_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div
      className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full border border-gold/40 bg-midnight/90 px-3 py-2 shadow-[0_8px_30px_rgba(0,0,0,0.55),0_0_20px_rgba(212,175,55,0.18)] backdrop-blur-md transition-all"
      role="region"
      aria-label="Christmas background music player"
    >
      <button
        type="button"
        onClick={handleTogglePlay}
        aria-label={
          isPlaying ? "Pause Christmas music" : "Play Christmas music"
        }
        title={isPlaying ? "Pause Christmas Music" : "Play Christmas Music"}
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold to-gold-bright px-3 py-1.5 text-xs font-bold text-midnight shadow-sm transition hover:brightness-105"
      >
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5 fill-current" />
        ) : (
          <Play className="h-3.5 w-3.5 fill-current" />
        )}
        <span className="hidden sm:inline">
          {isPlaying ? "Playing" : "Holiday Music"}
        </span>
      </button>

      {/* Subtle animated indicator or volume toggle */}
      <button
        type="button"
        onClick={() => setExpanded((e) => !e)}
        aria-label="Adjust music volume"
        title="Volume"
        className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/25 bg-midnight-light/80 text-gold-bright transition hover:border-gold"
      >
        {isPlaying ? (
          <Volume2 className="h-3.5 w-3.5 animate-pulse" />
        ) : (
          <Music className="h-3.5 w-3.5" />
        )}
      </button>

      {expanded && (
        <div className="flex items-center gap-2 pr-1">
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => handleVolumeChange(Number(e.target.value))}
            aria-label="Music volume"
            className="h-1.5 w-20 cursor-pointer accent-gold"
          />
        </div>
      )}
    </div>
  );
}
