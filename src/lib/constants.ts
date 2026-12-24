import type { BorderOption, GiftGlowTree } from "@/types/giftglow";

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

// Built-in Demo Tree so visitors can experience GiftGlow immediately
export const DEMO_TREE: GiftGlowTree = {
  id: "demo-tree-001",
  slug: "demo",
  nickname: "Santa's Elf",
  qr_image_url: "/demo-qr.svg",
  qr_border_style: "golden-wreath",
};
