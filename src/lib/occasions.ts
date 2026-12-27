import type { OccasionId } from "@/types/giftglow";

export interface OccasionConfig {
  id: OccasionId;
  name: string;
  shortDescription: string;
  emoji: string;
  primaryColor: string;
  secondaryColor: string;
  backgroundGradient: string;
  defaultGreeting: string;
  defaultMessages: string[];
  centerpiece:
    | "christmas-tree"
    | "new-year"
    | "birthday-cake"
    | "anniversary"
    | "wedding"
    | "graduation"
    | "crest";
  showSnow: boolean;
}

export const OCCASIONS: Record<OccasionId, OccasionConfig> = {
  christmas: {
    id: "christmas",
    name: "Christmas",
    shortDescription: "Glowing Christmas tree, fairy lights, snow & holiday gifts",
    emoji: "🎄",
    primaryColor: "#0D7A5F",
    secondaryColor: "#F5D061",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #102A38 0%, #0B1120 55%, #070B14 100%)",
    defaultGreeting:
      "Merry Christmas! Tap any glowing gift box below to unwrap a holiday surprise.",
    defaultMessages: [
      "May your Christmas sparkle with moments of love, laughter, and goodwill!",
      "Wishing you a season filled with warm lights, cozy nights, and endless blessings. Merry Christmas!",
      "Sending you golden wishes, heartfelt gratitude, and a whole lot of holiday cheer!",
    ],
    centerpiece: "christmas-tree",
    showSnow: true,
  },
  "new-year": {
    id: "new-year",
    name: "New Year",
    shortDescription: "Live countdown, golden fireworks, confetti & resolutions",
    emoji: "🎆",
    primaryColor: "#D4AF37",
    secondaryColor: "#FDE68A",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #29200A 0%, #0B0D14 55%, #05060A 100%)",
    defaultGreeting:
      "Happy New Year! Tap a gift box to celebrate fresh beginnings and golden blessings.",
    defaultMessages: [
      "Cheers to a bright, prosperous, and joyful New Year ahead!",
      "May this new year bring you new adventures, good health, and endless abundance!",
      "Wishing you 365 days of happiness, peace, and breakthroughs. Happy New Year!",
    ],
    centerpiece: "new-year",
    showSnow: false,
  },
  birthday: {
    id: "birthday",
    name: "Birthday",
    shortDescription: "Birthday cake, flickering candles, balloons & party gifts",
    emoji: "🎂",
    primaryColor: "#EC4899",
    secondaryColor: "#F5D061",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #3B1230 0%, #111124 55%, #080812 100%)",
    defaultGreeting:
      "Happy Birthday! Unwrap a birthday gift box to send love and birthday cheer.",
    defaultMessages: [
      "Happy Birthday! Wishing you a year filled with joy, laughter, and unforgettable memories!",
      "May all your birthday wishes come true today and always. Celebrate big!",
      "Here's to another amazing year around the sun. Happy Birthday!",
    ],
    centerpiece: "birthday-cake",
    showSnow: false,
  },
  anniversary: {
    id: "anniversary",
    name: "Anniversary",
    shortDescription: "Romantic floral wreath, hearts & shared milestone gifts",
    emoji: "💐",
    primaryColor: "#E11D48",
    secondaryColor: "#FBCFE8",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #3B0D1E 0%, #120B18 55%, #09060E 100%)",
    defaultGreeting:
      "Happy Anniversary! Celebrate our milestone by unwrapping a gift box below.",
    defaultMessages: [
      "Wishing you a lifetime of love, laughter, and beautiful memories together. Happy Anniversary!",
      "Cheers to another wonderful year of love and partnership!",
      "May your love continue to grow stronger and brighter every single day!",
    ],
    centerpiece: "anniversary",
    showSnow: false,
  },
  wedding: {
    id: "wedding",
    name: "Wedding",
    shortDescription: "Elegant gold rings, floral arch & couple gift registry",
    emoji: "💍",
    primaryColor: "#D4AF37",
    secondaryColor: "#FDFBF7",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #2B2418 0%, #0E1320 55%, #080A12 100%)",
    defaultGreeting:
      "Welcome to our Wedding Celebration! Tap a gift box to share your blessings.",
    defaultMessages: [
      "Congratulations on your wedding! Wishing you a lifetime of love and happiness together!",
      "May your marriage be filled with joy, understanding, and endless blessings!",
      "Best wishes to the newlyweds on this magical new chapter!",
    ],
    centerpiece: "wedding",
    showSnow: false,
  },
  graduation: {
    id: "graduation",
    name: "Graduation",
    shortDescription: "Graduation cap, diploma scroll & achievement gifts",
    emoji: "🎓",
    primaryColor: "#2563EB",
    secondaryColor: "#F5D061",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #10254A 0%, #0B1120 55%, #060913 100%)",
    defaultGreeting:
      "Congratulations, Graduate! Tap a gift box to celebrate this proud achievement.",
    defaultMessages: [
      "Congratulations on your graduation! So proud of everything you've accomplished!",
      "The future is bright—wishing you success and fulfillment in your next chapter!",
      "Hats off to you, Graduate! May your hard work open amazing doors ahead!",
    ],
    centerpiece: "graduation",
    showSnow: false,
  },
  valentines: {
    id: "valentines",
    name: "Valentine's Day",
    shortDescription: "Glowing heart centerpiece, rose accents & sweet notes",
    emoji: "❤️",
    primaryColor: "#F43F5E",
    secondaryColor: "#FDE047",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #450A1F 0%, #150A16 55%, #0A060D 100%)",
    defaultGreeting:
      "Happy Valentine's Day! Tap a gift box to share a little love and sweetness.",
    defaultMessages: [
      "Happy Valentine's Day! Sending you warmth, love, and smiles today!",
      "You are appreciated more than words can say. Happy Valentine's Day!",
    ],
    centerpiece: "anniversary",
    showSnow: false,
  },
  "baby-shower": {
    id: "baby-shower",
    name: "Baby Shower",
    shortDescription: "Starlight pastel glow for welcoming a little miracle",
    emoji: "🍼",
    primaryColor: "#38BDF8",
    secondaryColor: "#FDE68A",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #0E344A 0%, #0B1526 55%, #070C17 100%)",
    defaultGreeting:
      "Welcome to our Baby Shower! Tap a gift box to shower our little one with love.",
    defaultMessages: [
      "Wishing your growing family endless joy, health, and sweet cuddles!",
      "So excited to welcome your little bundle of joy into the world!",
    ],
    centerpiece: "crest",
    showSnow: false,
  },
  halloween: {
    id: "halloween",
    name: "Halloween",
    shortDescription: "Glowing pumpkin magic, autumn amber & trick-or-treat gifts",
    emoji: "🎃",
    primaryColor: "#F97316",
    secondaryColor: "#A855F7",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #3B180A 0%, #160B1E 55%, #0A060E 100%)",
    defaultGreeting:
      "Happy Halloween! Tap a mystery gift box for a sweet treat—no tricks!",
    defaultMessages: [
      "Have a spooktacular Halloween filled with fun, laughter, and sweet treats!",
      "Wishing you a magically fun Halloween night!",
    ],
    centerpiece: "crest",
    showSnow: false,
  },
  "mothers-day": {
    id: "mothers-day",
    name: "Mother's Day",
    shortDescription: "Blooming floral tribute & heartfelt gratitude for Mom",
    emoji: "🌷",
    primaryColor: "#DB2777",
    secondaryColor: "#FDE68A",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #3D1029 0%, #130B1A 55%, #09060E 100%)",
    defaultGreeting:
      "Happy Mother's Day! Tap a gift box to celebrate the most wonderful Mom.",
    defaultMessages: [
      "Happy Mother's Day! Thank you for your endless love, care, and strength.",
      "Wishing you a day filled with relaxation, love, and appreciation!",
    ],
    centerpiece: "anniversary",
    showSnow: false,
  },
  "fathers-day": {
    id: "fathers-day",
    name: "Father's Day",
    shortDescription: "Classic navy & gold crest celebrating Dad",
    emoji: "👔",
    primaryColor: "#0EA5E9",
    secondaryColor: "#D4AF37",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #0E2942 0%, #0B1120 55%, #060912 100%)",
    defaultGreeting:
      "Happy Father's Day! Tap a gift box to celebrate an amazing Dad.",
    defaultMessages: [
      "Happy Father's Day! Thank you for always being our rock and inspiration.",
      "Wishing you a relaxing and joyful Father's Day!",
    ],
    centerpiece: "crest",
    showSnow: false,
  },
  custom: {
    id: "custom",
    name: "Custom Celebration",
    shortDescription: "Create your own occasion for reunions, promos & parties",
    emoji: "✨",
    primaryColor: "#D4AF37",
    secondaryColor: "#10B981",
    backgroundGradient:
      "radial-gradient(circle at 50% 0%, #172B3A 0%, #0B1120 55%, #070B14 100%)",
    defaultGreeting:
      "Let's celebrate! Tap any glowing gift box below to unwrap a special surprise.",
    defaultMessages: [
      "Wishing you joy, success, and wonderful memories on this special day!",
      "Cheers to celebrating life's best moments together!",
    ],
    centerpiece: "crest",
    showSnow: false,
  },
};

export const OCCASION_LIST: OccasionConfig[] = Object.values(OCCASIONS);

export function getOccasionConfig(id?: OccasionId | string | null): OccasionConfig {
  if (id && id in OCCASIONS) {
    return OCCASIONS[id as OccasionId];
  }
  return OCCASIONS.christmas;
}
