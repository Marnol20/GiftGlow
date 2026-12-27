import { getCloudflareContext } from "@opennextjs/cloudflare";
import type {
  GiftGlowTree,
  GiftStyleConfig,
  OccasionId,
  PaymentPlatformId,
  QrBorderStyle,
  TreeConfig,
  TreeContributor,
} from "@/types/giftglow";

export interface D1Result<T = unknown> {
  results: T[];
  success: boolean;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  run(): Promise<{ success: boolean }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export async function getDB(): Promise<D1Database | null> {
  try {
    const ctx = await getCloudflareContext({ async: true });
    const env = ctx.env as unknown as { DB?: D1Database };
    return env.DB ?? null;
  } catch {
    return null;
  }
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export interface DbTreeRow {
  id: string;
  user_id: string;
  slug: string;
  nickname: string;
  occasion?: string;
  occasion_label?: string | null;
  greeting: string;
  payment_platform: string;
  qr_image_url: string;
  qr_border_style: string;
  invite_token: string;
  require_approval: number;
  is_public: number;
  tree_config: string;
  owner_gift_style: string;
  custom_messages: string;
  view_count: number;
  gift_open_count: number;
  created_at: string;
  updated_at: string;
}

export function mapTreeRow(row: DbTreeRow): GiftGlowTree {
  return {
    id: row.id,
    user_id: row.user_id,
    slug: row.slug,
    nickname: row.nickname,
    occasion: (row.occasion || "christmas") as OccasionId,
    occasion_label: row.occasion_label ?? null,
    greeting: row.greeting,
    payment_platform: (row.payment_platform || "gcash") as PaymentPlatformId,
    qr_image_url: row.qr_image_url,
    qr_border_style: (row.qr_border_style || "golden-wreath") as QrBorderStyle,
    invite_token: row.invite_token,
    require_approval: Boolean(row.require_approval),
    is_public: Boolean(row.is_public),
    tree_config: safeJsonParse<Partial<TreeConfig>>(row.tree_config, {}),
    owner_gift_style: safeJsonParse<Partial<GiftStyleConfig>>(
      row.owner_gift_style,
      {}
    ),
    custom_messages: safeJsonParse<string[]>(row.custom_messages, []),
    view_count: row.view_count ?? 0,
    gift_open_count: row.gift_open_count ?? 0,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export interface DbContributorRow {
  id: string;
  tree_id: string;
  user_id: string;
  nickname: string;
  payment_platform: string;
  qr_image_url: string;
  qr_border_style: string;
  gift_style: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export function mapContributorRow(row: DbContributorRow): TreeContributor {
  return {
    id: row.id,
    tree_id: row.tree_id,
    user_id: row.user_id,
    nickname: row.nickname,
    payment_platform: (row.payment_platform || "gcash") as PaymentPlatformId,
    qr_image_url: row.qr_image_url,
    qr_border_style: (row.qr_border_style || "golden-wreath") as QrBorderStyle,
    gift_style: safeJsonParse<Partial<GiftStyleConfig>>(row.gift_style, {}),
    status: (row.status || "approved") as TreeContributor["status"],
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
