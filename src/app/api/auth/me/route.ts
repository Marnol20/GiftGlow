import { NextResponse } from "next/server";
import {
  getDB,
  mapContributorRow,
  mapTreeRow,
  type DbContributorRow,
  type DbTreeRow,
} from "@/lib/cloudflare/db";
import { getSessionUser } from "@/lib/cloudflare/auth";

export async function GET() {
  const db = await getDB();
  if (!db) {
    return NextResponse.json({ user: null, tree: null, contributors: [], wishCount: 0 });
  }

  const user = await getSessionUser(db);
  if (!user) {
    return NextResponse.json({ user: null, tree: null, contributors: [], wishCount: 0 });
  }

  const treeRow = await db
    .prepare("SELECT * FROM trees WHERE user_id = ?")
    .bind(user.id)
    .first<DbTreeRow>();

  if (!treeRow) {
    return NextResponse.json({
      user,
      tree: null,
      contributors: [],
      wishCount: 0,
    });
  }

  const [contribRes, wishRow] = await Promise.all([
    db
      .prepare(
        "SELECT * FROM tree_contributors WHERE tree_id = ? ORDER BY created_at DESC"
      )
      .bind(treeRow.id)
      .all<DbContributorRow>(),
    db
      .prepare("SELECT COUNT(*) as cnt FROM tree_wishes WHERE tree_id = ?")
      .bind(treeRow.id)
      .first<{ cnt: number }>(),
  ]);

  return NextResponse.json({
    user,
    tree: mapTreeRow(treeRow),
    contributors: (contribRes.results ?? []).map(mapContributorRow),
    wishCount: wishRow?.cnt ?? 0,
  });
}
