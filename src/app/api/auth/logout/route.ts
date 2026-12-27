import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDB } from "@/lib/cloudflare/db";
import { SESSION_COOKIE_NAME } from "@/lib/cloudflare/auth";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    const db = await getDB();
    if (db) {
      await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  return NextResponse.json({ ok: true });
}
