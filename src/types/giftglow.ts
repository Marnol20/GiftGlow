export type OccasionId =
  | "christmas"
  | "new-year"
  | "birthday"
  | "anniversary"
  | "wedding"
  | "graduation"
  | "valentines"
  | "baby-shower"
  | "halloween"
  | "mothers-day"
  | "fathers-day"
  | "custom";

export type QrBorderStyle =
  | "golden-wreath"
  | "emerald-ribbon"
  | "starlight-gold"
  | "frosted-holly";

export type PaymentPlatformId =
  | "gcash"
  | "maya"
  | "gotyme"
  | "seabank"
  | "qrph"
  | "paypal"
  | "other";

export interface PaymentPlatformOption {
  id: PaymentPlatformId;
  name: string;
  shortLabel: string;
  accentColor: string;
}

export type TreeThemeId =
  | "classic-christmas"
  | "winter-wonderland"
  | "golden-christmas"
  | "candy-cane"
  | "midnight-christmas"
  | "cozy-christmas"
  | "magical-emerald"
  | "snowy-night";

export interface TreeConfig {
  theme: TreeThemeId;
  treeColor: string;
  lightColor: string;
  ornamentColor: string;
  starStyle: "gold" | "silver" | "warm-white" | "ruby";
  snowIntensity: "off" | "gentle" | "blizzard";
  backgroundStyle: "midnight" | "emerald-night" | "aurora" | "crimson-hearth";
  lightingIntensity: "soft" | "bright" | "radiant";
  giftArrangement: "clustered" | "arched" | "tiered";
}

export interface GiftStyleConfig {
  wrapColor: string;
  ribbonColor: string;
  bowStyle: "classic" | "double" | "star";
  pattern: "solid" | "stripes" | "dots" | "sparkle";
  glowEffect: boolean;
}

export type ContributorStatus = "approved" | "pending" | "removed";

export interface TreeContributor {
  id: string;
  tree_id: string;
  user_id?: string;
  nickname: string;
  payment_platform: PaymentPlatformId;
  qr_image_url: string;
  qr_border_style: QrBorderStyle;
  gift_style?: Partial<GiftStyleConfig>;
  status: ContributorStatus;
  created_at?: string;
  updated_at?: string;
}

export interface GiftGlowTree {
  id: string;
  user_id?: string;
  slug: string;
  nickname: string;
  occasion?: OccasionId;
  occasion_label?: string | null;
  greeting?: string;
  payment_platform?: PaymentPlatformId;
  qr_image_url: string;
  qr_border_style: QrBorderStyle;
  invite_token?: string;
  require_approval?: boolean;
  is_public?: boolean;
  tree_config?: Partial<TreeConfig>;
  owner_gift_style?: Partial<GiftStyleConfig>;
  view_count?: number;
  gift_open_count?: number;
  custom_messages?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface GiftRevealTarget {
  nickname: string;
  slug: string;
  payment_platform: PaymentPlatformId;
  qr_image_url: string;
  qr_border_style: QrBorderStyle;
  roleLabel?: string;
}

export interface ChristmasMessage {
  id: string;
  content: string;
  category: string;
}

export type WishReaction =
  | "sent-gift"
  | "merry-christmas"
  | "blessed"
  | "warm-hugs";

export interface TreeWish {
  id: string;
  tree_id: string;
  visitor_name: string;
  message: string;
  reaction: WishReaction;
  created_at: string;
}

export interface BorderOption {
  id: QrBorderStyle;
  name: string;
  description: string;
  badge: string;
}
