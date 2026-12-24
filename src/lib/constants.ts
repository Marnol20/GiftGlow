import type {
  BorderOption,
  GiftGlowTree,
  GiftStyleConfig,
  PaymentPlatformId,
  PaymentPlatformOption,
  TreeConfig,
  TreeContributor,
  TreeThemeId,
} from "@/types/giftglow";

// Configurable application limits (also enforced server-side in PostgreSQL)
export const APP_LIMITS = {
  maxContributorsPerTree: 20,
  maxGiftBoxesPerTree: 40,
  maxQrPerContributor: 1,
  maxActiveContributionsPerTree: 1,
  maxCustomMessages: 8,
} as const;

export const PAYMENT_PLATFORMS: PaymentPlatformOption[] = [
  {
    id: "gcash",
    name: "GCash",
    shortLabel: "GCash",
    accentColor: "#007DFE",
  },
  {
    id: "maya",
    name: "Maya",
    shortLabel: "Maya",
    accentColor: "#00B14F",
  },
  {
    id: "gotyme",
    name: "GoTyme Bank",
    shortLabel: "GoTyme",
    accentColor: "#00E5D1",
  },
  {
    id: "seabank",
    name: "SeaBank",
    shortLabel: "SeaBank",
    accentColor: "#FF6B00",
  },
  {
    id: "qrph",
    name: "QRPh / Bank QR",
    shortLabel: "QRPh",
    accentColor: "#D4AF37",
  },
  {
    id: "paypal",
    name: "PayPal QR",
    shortLabel: "PayPal",
    accentColor: "#003087",
  },
  {
    id: "other",
    name: "Other QR Wallet",
    shortLabel: "QR Wallet",
    accentColor: "#10B981",
  },
];

export function getPaymentPlatform(id?: PaymentPlatformId | string): PaymentPlatformOption {
  return (
    PAYMENT_PLATFORMS.find((p) => p.id === id) ?? PAYMENT_PLATFORMS[0]
  );
}

export const DEFAULT_TREE_CONFIG: TreeConfig = {
  theme: "magical-emerald",
  treeColor: "#0D7A5F",
  lightColor: "#F5D061",
  ornamentColor: "#D4AF37",
  starStyle: "gold",
  snowIntensity: "gentle",
  backgroundStyle: "midnight",
  lightingIntensity: "bright",
  giftArrangement: "clustered",
};

export const DEFAULT_GIFT_STYLE: GiftStyleConfig = {
  wrapColor: "#0D7A5F",
  ribbonColor: "#F5D061",
  bowStyle: "classic",
  pattern: "solid",
  glowEffect: true,
};

export const TREE_THEME_PRESETS: Record<
  TreeThemeId,
  { name: string; description: string; config: TreeConfig }
> = {
  "classic-christmas": {
    name: "Classic Christmas",
    description: "Traditional pine green with ruby and gold accents",
    config: {
      theme: "classic-christmas",
      treeColor: "#146B3A",
      lightColor: "#FFD166",
      ornamentColor: "#DC2626",
      starStyle: "gold",
      snowIntensity: "gentle",
      backgroundStyle: "midnight",
      lightingIntensity: "bright",
      giftArrangement: "clustered",
    },
  },
  "winter-wonderland": {
    name: "Winter Wonderland",
    description: "Frosted icy pine with silver starlight and snowfall",
    config: {
      theme: "winter-wonderland",
      treeColor: "#2B6E7D",
      lightColor: "#E0F2FE",
      ornamentColor: "#BAE6FD",
      starStyle: "silver",
      snowIntensity: "blizzard",
      backgroundStyle: "aurora",
      lightingIntensity: "radiant",
      giftArrangement: "arched",
    },
  },
  "golden-christmas": {
    name: "Golden Christmas",
    description: "Opulent champagne gold glow and warm candlelight",
    config: {
      theme: "golden-christmas",
      treeColor: "#0A5C44",
      lightColor: "#F5D061",
      ornamentColor: "#FBBF24",
      starStyle: "gold",
      snowIntensity: "gentle",
      backgroundStyle: "midnight",
      lightingIntensity: "radiant",
      giftArrangement: "tiered",
    },
  },
  "candy-cane": {
    name: "Candy Cane Christmas",
    description: "Festive crimson and warm-white peppermint cheer",
    config: {
      theme: "candy-cane",
      treeColor: "#0F6B4E",
      lightColor: "#FDFBF7",
      ornamentColor: "#EF4444",
      starStyle: "ruby",
      snowIntensity: "gentle",
      backgroundStyle: "crimson-hearth",
      lightingIntensity: "bright",
      giftArrangement: "clustered",
    },
  },
  "midnight-christmas": {
    name: "Midnight Christmas",
    description: "Deep starry night navy with shimmering gold lights",
    config: {
      theme: "midnight-christmas",
      treeColor: "#084C41",
      lightColor: "#FDE68A",
      ornamentColor: "#93C5FD",
      starStyle: "warm-white",
      snowIntensity: "gentle",
      backgroundStyle: "midnight",
      lightingIntensity: "soft",
      giftArrangement: "arched",
    },
  },
  "cozy-christmas": {
    name: "Cozy Christmas",
    description: "Warm fireside amber lights and comforting emerald",
    config: {
      theme: "cozy-christmas",
      treeColor: "#155E4B",
      lightColor: "#FDBA74",
      ornamentColor: "#F59E0B",
      starStyle: "warm-white",
      snowIntensity: "off",
      backgroundStyle: "crimson-hearth",
      lightingIntensity: "soft",
      giftArrangement: "clustered",
    },
  },
  "magical-emerald": {
    name: "Magical Emerald",
    description: "Signature GiftGlow emerald pine with radiant gold",
    config: DEFAULT_TREE_CONFIG,
  },
  "snowy-night": {
    name: "Snowy Night",
    description: "Heavy snowfall over a glowing aurora pine tree",
    config: {
      theme: "snowy-night",
      treeColor: "#0E5A5A",
      lightColor: "#FDFBF7",
      ornamentColor: "#F5D061",
      starStyle: "silver",
      snowIntensity: "blizzard",
      backgroundStyle: "emerald-night",
      lightingIntensity: "radiant",
      giftArrangement: "tiered",
    },
  },
};

export const QR_BORDER_OPTIONS: BorderOption[] = [
  {
    id: "golden-wreath",
    name: "Golden Wreath",
    description: "Warm metallic gold frame with festive corner stars",
    badge: "Classic",
  },
  {
    id: "emerald-ribbon",
    name: "Emerald Ribbon",
    description: "Deep emerald pine border trimmed with gold satin",
    badge: "Signature",
  },
  {
    id: "starlight-gold",
    name: "Starlight Gold",
    description: "Midnight navy halo with shimmering gold starlight",
    badge: "Magical",
  },
  {
    id: "frosted-holly",
    name: "Frosted Holly",
    description: "Crisp warm-white frost accent with winter holly glow",
    badge: "Cozy",
  },
];

export const FALLBACK_CHRISTMAS_MESSAGES: string[] = [
  "May your Christmas sparkle with moments of love, laughter, and goodwill. Thank you for being a gift in my life!",
  "Wishing you a season filled with warm lights, cozy nights, and endless blessings. Merry Christmas!",
  "No matter how big or small, every gift carries a piece of Christmas magic. Wishing you joy all year round!",
  "May the glow of this Christmas tree bring peace, warmth, and wonderful surprises to your home.",
  "Sending you golden wishes, heartfelt gratitude, and a whole lot of holiday cheer. Merry Christmas!",
  "Here’s to twinkling lights, joyful hearts, and cherished memories. May your holidays be truly magical!",
  "May your days be merry, your heart be light, and your New Year shine bright!",
  "Thank you for sharing the spirit of giving this Christmas. Wishing you abundant blessings ahead!",
  "Underneath the Christmas lights, may you find peace, laughter, and everything that makes your heart smile.",
  "A little Christmas magic goes a long way—may your season overflow with warmth and happiness!",
  "Cheers to love, generosity, and the magic of Christmas. Wishing you and your loved ones a joyous holiday!",
  "May every star on the tree remind you how appreciated you are. Merry Christmas and Happy Holidays!",
];

export const MAX_QR_FILE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
export const ALLOWED_QR_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

// Built-in Demo Tree with fictional sample contributors
export const DEMO_TREE: GiftGlowTree = {
  id: "demo-tree-001",
  slug: "demo",
  nickname: "Santa's Elf",
  greeting:
    "Welcome to the GiftGlow Demo Tree! Tap any gift box to preview how multi-contributor QR gifting works.",
  payment_platform: "gcash",
  qr_image_url: "/demo-qr.svg",
  qr_border_style: "golden-wreath",
  tree_config: DEFAULT_TREE_CONFIG,
  owner_gift_style: {
    wrapColor: "#D4AF37",
    ribbonColor: "#FDFBF7",
    bowStyle: "classic",
    pattern: "sparkle",
    glowEffect: true,
  },
};

export const DEMO_CONTRIBUTORS: TreeContributor[] = [
  {
    id: "demo-contrib-1",
    tree_id: "demo-tree-001",
    nickname: "Ate Clara (Sample)",
    payment_platform: "maya",
    qr_image_url: "/demo-qr.svg",
    qr_border_style: "emerald-ribbon",
    gift_style: {
      wrapColor: "#0D7A5F",
      ribbonColor: "#F5D061",
      bowStyle: "double",
      pattern: "stripes",
      glowEffect: true,
    },
    status: "approved",
  },
  {
    id: "demo-contrib-2",
    tree_id: "demo-tree-001",
    nickname: "Kuya Marco (Sample)",
    payment_platform: "gotyme",
    qr_image_url: "/demo-qr.svg",
    qr_border_style: "starlight-gold",
    gift_style: {
      wrapColor: "#1E3A5F",
      ribbonColor: "#F5D061",
      bowStyle: "star",
      pattern: "dots",
      glowEffect: true,
    },
    status: "approved",
  },
  {
    id: "demo-contrib-3",
    tree_id: "demo-tree-001",
    nickname: "Lola Nena (Sample)",
    payment_platform: "qrph",
    qr_image_url: "/demo-qr.svg",
    qr_border_style: "frosted-holly",
    gift_style: {
      wrapColor: "#B91C1C",
      ribbonColor: "#FDFBF7",
      bowStyle: "classic",
      pattern: "solid",
      glowEffect: true,
    },
    status: "approved",
  },
];
