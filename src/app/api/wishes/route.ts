import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import { generateRandomHex } from "@/lib/cloudflare/auth";

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json({ error: "DB unavailable" }, { status: 503 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    tree_id?: string;
    visitor_name?: string;
    message?: string;
    reaction?: string;
  };

  const treeId = body.tree_id ?? "";
  const visitorName = (body.visitor_name ?? "").trim().slice(0, 40);
  const message = (body.message ?? "").trim().slice(0, 240);
  const reaction = body.reaction ?? "merry-christmas";

  if (!treeId || !visitorName || !message) {
    return NextResponse.json(
      { error: "Please enter your name and a short Christmas wish." },
      { status: 400 }
    );
  }

  const id = `wish_${generateRandomHex(10)}`;
  const createdAt = new Date().toISOString();

  await db
    .prepare(
      "INSERT INTO tree_wishes (id, tree_id, visitor_name, message, reaction, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .bind(id, treeId, visitorName, message, reaction, createdAt)
    .run();

  return NextResponse.json({
    wish: {
      id,
      tree_id: treeId,
      visitor_name: visitorName,
      message,
      reaction,
      created_at: createdAt,
    },
  });
}
