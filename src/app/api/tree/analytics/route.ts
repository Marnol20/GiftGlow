import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) return NextResponse.json({ ok: false });

  const body = (await request.json().catch(() => ({}))) as {
    slug?: string;
    type?: "view" | "open";
  };
  const slug = (body.slug ?? "").toLowerCase();
  if (!slug || slug === "demo") return NextResponse.json({ ok: true });

  if (body.type === "open") {
    await db
      .prepare("UPDATE trees SET gift_open_count = gift_open_count + 1 WHERE slug = ?")
      .bind(slug)
      .run();
  } else {
    await db
      .prepare("UPDATE trees SET view_count = view_count + 1 WHERE slug = ?")
      .bind(slug)
      .run();
  }

  return NextResponse.json({ ok: true });
}
