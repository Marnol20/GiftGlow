"use client";

import { Dices, Gift, Palette, Redo2, Shuffle, Undo2 } from "lucide-react";
import type {
  GiftStyleConfig,
  TreeConfig,
  TreeThemeId,
} from "@/types/giftglow";
import { TREE_THEME_PRESETS } from "@/lib/constants";
import { randomizeGiftStyle, randomizeTreeConfig } from "@/lib/customization";

interface TreeCustomizerPanelProps {
  treeConfig: TreeConfig;
  giftStyle: GiftStyleConfig;
  onChangeTreeConfig: (next: TreeConfig) => void;
  onChangeGiftStyle: (next: GiftStyleConfig) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onShuffleAllGifts?: () => void;
}

const THEME_IDS = Object.keys(TREE_THEME_PRESETS) as TreeThemeId[];

export function TreeCustomizerPanel({
  treeConfig,
  giftStyle,
  onChangeTreeConfig,
  onChangeGiftStyle,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onShuffleAllGifts,
}: TreeCustomizerPanelProps) {
  return (
    <div className="space-y-6">
      {/* Tree Themes & Randomize */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold-bright uppercase">
            <Palette className="h-4 w-4" />
            Tree Themes &amp; Decorations
          </span>
          <div className="flex items-center gap-1.5">
            {onUndo && (
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                title="Undo decoration change"
                className="inline-flex items-center gap-1 rounded-lg border border-gold/25 bg-midnight/80 px-2.5 py-1 text-[11px] font-semibold text-warm-white/85 transition hover:border-gold disabled:opacity-35"
              >
                <Undo2 className="h-3 w-3" />
                Undo
              </button>
            )}
            {onRedo && (
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                title="Redo decoration change"
                className="inline-flex items-center gap-1 rounded-lg border border-gold/25 bg-midnight/80 px-2.5 py-1 text-[11px] font-semibold text-warm-white/85 transition hover:border-gold disabled:opacity-35"
              >
                <Redo2 className="h-3 w-3" />
                Redo
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                onChangeTreeConfig(randomizeTreeConfig(treeConfig.theme))
              }
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-deep/70 px-3 py-1 text-[11px] font-bold text-gold-bright ring-1 ring-gold/40 transition hover:bg-emerald-deep"
            >
              <Dices className="h-3.5 w-3.5" />
              Randomize Decorations
            </button>
          </div>
        </div>

        {/* 8 Preset Themes */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEME_IDS.map((id) => {
            const preset = TREE_THEME_PRESETS[id];
            const active = treeConfig.theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTreeConfig({ ...preset.config })}
                className={`rounded-xl border p-2.5 text-left transition ${
                  active
                    ? "border-gold bg-emerald-deep/45 shadow-[0_0_14px_rgba(212,175,55,0.2)]"
                    : "border-gold/20 bg-midnight/65 hover:border-gold/50"
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-3 w-3 rounded-full ring-1 ring-white/40"
                    style={{ backgroundColor: preset.config.treeColor }}
                  />
                  <span
                    className="h-3 w-3 rounded-full ring-1 ring-white/40"
                    style={{ backgroundColor: preset.config.ornamentColor }}
                  />
                </div>
                <div className="mt-1.5 text-xs font-semibold text-warm-white">
                  {preset.name}
                </div>
              </button>
            );
          })}
        </div>

        {/* Fine-Grained Tree Controls */}
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Tree Color
            <input
              type="color"
              value={treeConfig.treeColor}
              onChange={(e) =>
                onChangeTreeConfig({ ...treeConfig, treeColor: e.target.value })
              }
              className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Light Color
            <input
              type="color"
              value={treeConfig.lightColor}
              onChange={(e) =>
                onChangeTreeConfig({ ...treeConfig, lightColor: e.target.value })
              }
              className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Ornaments
            <input
              type="color"
              value={treeConfig.ornamentColor}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  ornamentColor: e.target.value,
                })
              }
              className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Star Topper
            <select
              value={treeConfig.starStyle}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  starStyle: e.target.value as TreeConfig["starStyle"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="warm-white">Warm White</option>
              <option value="ruby">Ruby</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Snowfall
            <select
              value={treeConfig.snowIntensity}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  snowIntensity: e.target.value as TreeConfig["snowIntensity"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="off">Off</option>
              <option value="gentle">Gentle</option>
              <option value="blizzard">Snowy</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Background
            <select
              value={treeConfig.backgroundStyle}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  backgroundStyle: e.target
                    .value as TreeConfig["backgroundStyle"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="midnight">Midnight Navy</option>
              <option value="emerald-night">Emerald Night</option>
              <option value="aurora">Winter Aurora</option>
              <option value="crimson-hearth">Cozy Hearth</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Glow Intensity
            <select
              value={treeConfig.lightingIntensity}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  lightingIntensity: e.target
                    .value as TreeConfig["lightingIntensity"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="soft">Soft</option>
              <option value="bright">Bright</option>
              <option value="radiant">Radiant</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Gift Layout
            <select
              value={treeConfig.giftArrangement}
              onChange={(e) =>
                onChangeTreeConfig({
                  ...treeConfig,
                  giftArrangement: e.target
                    .value as TreeConfig["giftArrangement"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="clustered">Clustered</option>
              <option value="arched">Arched</option>
              <option value="tiered">Tiered Grid</option>
            </select>
          </label>
        </div>
      </div>

      {/* Gift Box Customization */}
      <div className="border-t border-gold/15 pt-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold-bright uppercase">
            <Gift className="h-4 w-4" />
            Gift Box Appearance
          </span>
          <button
            type="button"
            onClick={() => {
              onChangeGiftStyle(randomizeGiftStyle());
              if (onShuffleAllGifts) onShuffleAllGifts();
            }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-deep/70 px-3 py-1 text-[11px] font-bold text-gold-bright ring-1 ring-gold/40 transition hover:bg-emerald-deep"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle Gifts
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Wrap Color
            <input
              type="color"
              value={giftStyle.wrapColor}
              onChange={(e) =>
                onChangeGiftStyle({ ...giftStyle, wrapColor: e.target.value })
              }
              className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Ribbon Color
            <input
              type="color"
              value={giftStyle.ribbonColor}
              onChange={(e) =>
                onChangeGiftStyle({ ...giftStyle, ribbonColor: e.target.value })
              }
              className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
            />
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Bow Style
            <select
              value={giftStyle.bowStyle}
              onChange={(e) =>
                onChangeGiftStyle({
                  ...giftStyle,
                  bowStyle: e.target.value as GiftStyleConfig["bowStyle"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="classic">Classic</option>
              <option value="double">Double</option>
              <option value="star">Star</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
            Pattern
            <select
              value={giftStyle.pattern}
              onChange={(e) =>
                onChangeGiftStyle({
                  ...giftStyle,
                  pattern: e.target.value as GiftStyleConfig["pattern"],
                })
              }
              className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
            >
              <option value="solid">Solid</option>
              <option value="stripes">Stripes</option>
              <option value="dots">Polka Dots</option>
              <option value="sparkle">Sparkle</option>
            </select>
          </label>
          <label className="flex items-center gap-2 pt-4 text-xs text-warm-white/85">
            <input
              type="checkbox"
              checked={giftStyle.glowEffect}
              onChange={(e) =>
                onChangeGiftStyle({
                  ...giftStyle,
                  glowEffect: e.target.checked,
                })
              }
              className="h-4 w-4 accent-gold"
            />
            Glow
          </label>
        </div>
      </div>
    </div>
  );
}
