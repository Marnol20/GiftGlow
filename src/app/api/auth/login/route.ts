import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import { createSession, verifyPassword } from "@/lib/cloudflare/auth";

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json(
      { error: "Database service is temporarily unavailable." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as {
    email?: string;
    password?: string;
  };
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Please enter both your email and password." },
      { status: 400 }
    );
  }

  const user = await db
    .prepare(
      "SELECT id, email, password_hash, tutorial_completed FROM users WHERE email = ?"
    )
    .bind(email)
    .first<{
      id: string;
      email: string;
      password_hash: string;
      tutorial_completed: number;
    }>();

  if (!user || !(await verifyPassword(password, user.password_hash))) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  await createSession(db, user.id);

  return NextResponse.json({
    user: {
      id: user.id,
      email: user.email,
      tutorial_completed: Boolean(user.tutorial_completed),
    },
  });
}
