import type { GiftStyleConfig, TreeConfig, TreeThemeId } from "@/types/giftglow";
import { DEFAULT_GIFT_STYLE, DEFAULT_TREE_CONFIG } from "@/lib/constants";

const TREE_COLORS = ["#0D7A5F", "#146B3A", "#0A5C44", "#2B6E7D", "#0E5A5A", "#155E4B"];
const LIGHT_COLORS = ["#F5D061", "#FDFBF7", "#FFD166", "#E0F2FE", "#FDBA74", "#FDE68A"];
const ORNAMENT_COLORS = ["#D4AF37", "#DC2626", "#BAE6FD", "#F59E0B", "#EC4899", "#FBBF24"];
const STAR_STYLES: TreeConfig["starStyle"][] = ["gold", "silver", "warm-white", "ruby"];
const SNOW_INTENSITIES: TreeConfig["snowIntensity"][] = ["off", "gentle", "blizzard"];
const BACKGROUNDS: TreeConfig["backgroundStyle"][] = [
  "midnight",
  "emerald-night",
  "aurora",
  "crimson-hearth",
];
const LIGHTING_INTENSITIES: TreeConfig["lightingIntensity"][] = [
  "soft",
  "bright",
  "radiant",
];
const ARRANGEMENTS: TreeConfig["giftArrangement"][] = [
  "clustered",
  "arched",
  "tiered",
];

const WRAP_COLORS = [
  "#D4AF37",
  "#0D7A5F",
  "#1E3A5F",
  "#B91C1C",
  "#6D28D9",
  "#0F766E",
  "#BE185D",
  "#C2410C",
];
const RIBBON_COLORS = ["#FDFBF7", "#F5D061", "#064E3B", "#DC2626", "#BAE6FD"];
const BOW_STYLES: GiftStyleConfig["bowStyle"][] = ["classic", "double", "star"];
const PATTERNS: GiftStyleConfig["pattern"][] = ["solid", "stripes", "dots", "sparkle"];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

export function mergeTreeConfig(partial?: Partial<TreeConfig>): TreeConfig {
  return {
    ...DEFAULT_TREE_CONFIG,
    ...(partial ?? {}),
  };
}

export function mergeGiftStyle(partial?: Partial<GiftStyleConfig>): GiftStyleConfig {
  return {
    ...DEFAULT_GIFT_STYLE,
    ...(partial ?? {}),
  };
}

export function randomizeTreeConfig(currentTheme?: TreeThemeId): TreeConfig {
  return {
    theme: currentTheme ?? "magical-emerald",
    treeColor: pickRandom(TREE_COLORS),
    lightColor: pickRandom(LIGHT_COLORS),
    ornamentColor: pickRandom(ORNAMENT_COLORS),
    starStyle: pickRandom(STAR_STYLES),
    snowIntensity: pickRandom(SNOW_INTENSITIES),
    backgroundStyle: pickRandom(BACKGROUNDS),
    lightingIntensity: pickRandom(LIGHTING_INTENSITIES),
    giftArrangement: pickRandom(ARRANGEMENTS),
  };
}

export function randomizeGiftStyle(): GiftStyleConfig {
  const wrapColor = pickRandom(WRAP_COLORS);
  const availableRibbons = RIBBON_COLORS.filter((c) => c !== wrapColor);
  return {
    wrapColor,
    ribbonColor: pickRandom(availableRibbons),
    bowStyle: pickRandom(BOW_STYLES),
    pattern: pickRandom(PATTERNS),
    glowEffect: Math.random() > 0.2,
  };
}

export function getBackgroundGradient(
  style: TreeConfig["backgroundStyle"]
): string {
  switch (style) {
    case "emerald-night":
      return "radial-gradient(circle at 50% 0%, #064E3B 0%, #071915 55%, #040B0A 100%)";
    case "aurora":
      return "radial-gradient(circle at 50% 0%, #164E63 0%, #0F172A 55%, #060913 100%)";
    case "crimson-hearth":
      return "radial-gradient(circle at 50% 0%, #450A0A 0%, #170C14 55%, #0A070D 100%)";
    case "midnight":
    default:
      return "radial-gradient(circle at 50% 0%, #102A38 0%, #0B1120 55%, #070B14 100%)";
  }
}
