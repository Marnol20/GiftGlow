export type QrBorderStyle =
  | "golden-wreath"
  | "emerald-ribbon"
  | "starlight-gold"
  | "frosted-holly";

export interface GiftGlowTree {
  id: string;
  user_id?: string;
  slug: string;
  nickname: string;
  qr_image_url: string;
  qr_border_style: QrBorderStyle;
  view_count?: number;
  gift_open_count?: number;
  custom_messages?: string[];
  created_at?: string;
  updated_at?: string;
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
