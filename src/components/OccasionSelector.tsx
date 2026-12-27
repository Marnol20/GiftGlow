"use client";

import { Sparkles } from "lucide-react";
import type { OccasionId } from "@/types/giftglow";
import { OCCASION_LIST } from "@/lib/occasions";

interface OccasionSelectorProps {
  value: OccasionId;
  customLabel: string;
  onChange: (next: OccasionId) => void;
  onChangeCustomLabel: (label: string) => void;
}

export function OccasionSelector({
  value,
  customLabel,
  onChange,
  onChangeCustomLabel,
}: OccasionSelectorProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold-bright uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Choose Celebration Occasion
        </span>
        <span className="text-[11px] text-warm-white/55">12 Occasions</span>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {OCCASION_LIST.map((occ) => {
          const selected = value === occ.id;
          return (
            <button
              key={occ.id}
              type="button"
              onClick={() => onChange(occ.id)}
              className={`group rounded-2xl border p-3 text-left transition ${
                selected
                  ? "border-gold bg-emerald-deep/45 shadow-[0_0_18px_rgba(212,175,55,0.22)]"
                  : "border-gold/20 bg-midnight/65 hover:border-gold/55"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-lg leading-none" aria-hidden="true">
                  {occ.emoji}
                </span>
                <span
                  className="h-2.5 w-2.5 rounded-full ring-1 ring-white/40"
                  style={{ backgroundColor: occ.primaryColor }}
                />
              </div>
              <div className="mt-2 text-xs font-bold text-warm-white">
                {occ.name}
              </div>
              <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-warm-white/60">
                {occ.shortDescription}
              </p>
            </button>
          );
        })}
      </div>

      {value === "custom" && (
        <div>
          <label
            htmlFor="custom-occasion-label"
            className="mb-1 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
          >
            Custom Celebration Name
          </label>
          <input
            id="custom-occasion-label"
            type="text"
            maxLength={40}
            value={customLabel}
            onChange={(e) => onChangeCustomLabel(e.target.value)}
            placeholder="e.g., Family Reunion, Housewarming, Promotion"
            className="w-full rounded-xl border border-gold/25 bg-midnight/80 px-4 py-2 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}
