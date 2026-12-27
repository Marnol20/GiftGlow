import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import { getSessionUser } from "@/lib/cloudflare/auth";

export async function POST() {
  const db = await getDB();
  if (!db) return NextResponse.json({ ok: false }, { status: 503 });

  const user = await getSessionUser(db);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await db
    .prepare("UPDATE users SET tutorial_completed = 1 WHERE id = ?")
    .bind(user.id)
    .run();

  return NextResponse.json({ ok: true });
}
