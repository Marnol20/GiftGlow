import { NextResponse } from "next/server";
import { getDB, mapTreeRow, type DbTreeRow } from "@/lib/cloudflare/db";
import { generateRandomHex, getSessionUser } from "@/lib/cloudflare/auth";
import { APP_LIMITS } from "@/lib/constants";

function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json(
      { error: "Cloudflare D1 database unavailable." },
      { status: 503 }
    );
  }

  const user = await getSessionUser(db);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    nickname?: string;
    slug?: string;
    occasion?: string;
    occasion_label?: string | null;
    greeting?: string;
    payment_platform?: string;
    qr_image_url?: string;
    qr_border_style?: string;
    require_approval?: boolean;
    tree_config?: unknown;
    owner_gift_style?: unknown;
    custom_messages?: string[];
  };

  const nickname = (body.nickname ?? "").trim();
  const slug = sanitizeSlug(body.slug ?? "");
  const qrImageUrl = body.qr_image_url ?? "";

  if (!nickname || nickname.length > 50) {
    return NextResponse.json({ error: "Please enter a valid nickname." }, { status: 400 });
  }
  if (slug.length < 3 || slug === "demo") {
    return NextResponse.json(
      { error: "Please choose a link slug of at least 3 characters (not 'demo')." },
      { status: 400 }
    );
  }
  if (!qrImageUrl || qrImageUrl === "/demo-qr.svg") {
    return NextResponse.json(
      { error: "Please upload your payment QR code before saving." },
      { status: 400 }
    );
  }

  const existingOwn = await db
    .prepare("SELECT id, invite_token FROM trees WHERE user_id = ?")
    .bind(user.id)
    .first<{ id: string; invite_token: string }>();

  const slugConflict = await db
    .prepare("SELECT id FROM trees WHERE slug = ? AND user_id <> ?")
    .bind(slug, user.id)
    .first<{ id: string }>();

  if (slugConflict) {
    return NextResponse.json(
      { error: "That tree link is already taken. Try another slug!" },
      { status: 409 }
    );
  }

  const treeId = existingOwn?.id ?? `tree_${generateRandomHex(12)}`;
  const inviteToken = existingOwn?.invite_token ?? generateRandomHex(12);
  const customMessages = JSON.stringify(
    (body.custom_messages ?? []).slice(0, APP_LIMITS.maxCustomMessages)
  );
  const treeConfig = JSON.stringify(body.tree_config ?? {});
  const ownerGiftStyle = JSON.stringify(body.owner_gift_style ?? {});
  const greeting =
    (body.greeting ?? "").trim() ||
    "Merry Christmas! Click any glowing gift box below to unwrap a holiday surprise.";

  const occasion = (body.occasion ?? "christmas").trim() || "christmas";
  const occasionLabel = (body.occasion_label ?? "").trim().slice(0, 40) || null;

  if (existingOwn) {
    await db
      .prepare(
        `UPDATE trees SET
          slug = ?, nickname = ?, occasion = ?, occasion_label = ?, greeting = ?, payment_platform = ?,
          qr_image_url = ?, qr_border_style = ?, require_approval = ?,
          tree_config = ?, owner_gift_style = ?, custom_messages = ?,
          updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
      )
      .bind(
        slug,
        nickname,
        occasion,
        occasionLabel,
        greeting,
        body.payment_platform ?? "gcash",
        qrImageUrl,
        body.qr_border_style ?? "golden-wreath",
        body.require_approval ? 1 : 0,
        treeConfig,
        ownerGiftStyle,
        customMessages,
        treeId,
        user.id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO trees (
          id, user_id, slug, nickname, occasion, occasion_label, greeting, payment_platform,
          qr_image_url, qr_border_style, invite_token, require_approval,
          tree_config, owner_gift_style, custom_messages
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        treeId,
        user.id,
        slug,
        nickname,
        occasion,
        occasionLabel,
        greeting,
        body.payment_platform ?? "gcash",
        qrImageUrl,
        body.qr_border_style ?? "golden-wreath",
        inviteToken,
        body.require_approval ? 1 : 0,
        treeConfig,
        ownerGiftStyle,
        customMessages
      )
      .run();
  }

  const saved = await db
    .prepare("SELECT * FROM trees WHERE id = ?")
    .bind(treeId)
    .first<DbTreeRow>();

  return NextResponse.json({ tree: saved ? mapTreeRow(saved) : null });
}

export async function PATCH() {
  const db = await getDB();
  if (!db) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });

  const user = await getSessionUser(db);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const newToken = generateRandomHex(12);
  await db
    .prepare(
      "UPDATE trees SET invite_token = ?, updated_at = datetime('now') WHERE user_id = ?"
    )
    .bind(newToken, user.id)
    .run();

  return NextResponse.json({ invite_token: newToken });
}
