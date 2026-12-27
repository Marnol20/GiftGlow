import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import { generateRandomHex, getSessionUser } from "@/lib/cloudflare/auth";
import { APP_LIMITS } from "@/lib/constants";

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  }

  const user = await getSessionUser(db);
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    tree_id?: string;
    nickname?: string;
    payment_platform?: string;
    qr_image_url?: string;
    qr_border_style?: string;
    gift_style?: unknown;
  };

  const treeId = body.tree_id ?? "";
  const nickname = (body.nickname ?? "").trim();
  const qrImageUrl = body.qr_image_url ?? "";

  if (!treeId || !nickname || !qrImageUrl || qrImageUrl === "/demo-qr.svg") {
    return NextResponse.json(
      { error: "Please enter your nickname and upload your payment QR code." },
      { status: 400 }
    );
  }

  const tree = await db
    .prepare("SELECT id, require_approval FROM trees WHERE id = ?")
    .bind(treeId)
    .first<{ id: string; require_approval: number }>();

  if (!tree) {
    return NextResponse.json({ error: "Christmas tree not found." }, { status: 404 });
  }

  const existing = await db
    .prepare(
      "SELECT id, status FROM tree_contributors WHERE tree_id = ? AND user_id = ?"
    )
    .bind(treeId, user.id)
    .first<{ id: string; status: string }>();

  if (!existing) {
    const countRow = await db
      .prepare(
        "SELECT COUNT(*) as cnt FROM tree_contributors WHERE tree_id = ? AND status IN ('approved', 'pending')"
      )
      .bind(treeId)
      .first<{ cnt: number }>();

    if ((countRow?.cnt ?? 0) >= APP_LIMITS.maxContributorsPerTree) {
      return NextResponse.json(
        {
          error: `This tree has reached the maximum limit of ${APP_LIMITS.maxContributorsPerTree} contributors.`,
        },
        { status: 400 }
      );
    }
  }

  const id = existing?.id ?? `ctr_${generateRandomHex(12)}`;
  const status = existing
    ? existing.status
    : tree.require_approval
      ? "pending"
      : "approved";
  const giftStyle = JSON.stringify(body.gift_style ?? {});

  if (existing) {
    await db
      .prepare(
        `UPDATE tree_contributors SET
          nickname = ?, payment_platform = ?, qr_image_url = ?,
          qr_border_style = ?, gift_style = ?, updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
      )
      .bind(
        nickname,
        body.payment_platform ?? "gcash",
        qrImageUrl,
        body.qr_border_style ?? "golden-wreath",
        giftStyle,
        id,
        user.id
      )
      .run();
  } else {
    await db
      .prepare(
        `INSERT INTO tree_contributors (
          id, tree_id, user_id, nickname, payment_platform,
          qr_image_url, qr_border_style, gift_style, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        treeId,
        user.id,
        nickname,
        body.payment_platform ?? "gcash",
        qrImageUrl,
        body.qr_border_style ?? "golden-wreath",
        giftStyle,
        status
      )
      .run();
  }

  return NextResponse.json({ id, status });
}

export async function PATCH(request: Request) {
  const db = await getDB();
  if (!db) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });

  const user = await getSessionUser(db);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    status?: "approved";
  };
  if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  // Only tree owner can approve
  await db
    .prepare(
      `UPDATE tree_contributors SET status = 'approved', updated_at = datetime('now')
       WHERE id = ? AND tree_id IN (SELECT id FROM trees WHERE user_id = ?)`
    )
    .bind(body.id, user.id)
    .run();

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const db = await getDB();
  if (!db) return NextResponse.json({ error: "DB unavailable" }, { status: 503 });

  const user = await getSessionUser(db);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  // Allow either the contributor themselves OR the tree owner to delete
  await db
    .prepare(
      `DELETE FROM tree_contributors
       WHERE id = ? AND (user_id = ? OR tree_id IN (SELECT id FROM trees WHERE user_id = ?))`
    )
    .bind(id, user.id, user.id)
    .run();

  return NextResponse.json({ ok: true });
}
