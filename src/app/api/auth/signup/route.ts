import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import {
  generateRandomHex,
  hashPassword,
  validateEmailFormat,
  validatePasswordStrength,
} from "@/lib/cloudflare/auth";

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

  if (!email) {
    return NextResponse.json(
      { error: "Please enter your email address." },
      { status: 400 }
    );
  }

  if (!validateEmailFormat(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address (e.g., user@gmail.com)." },
      { status: 400 }
    );
  }

  const passwordError = validatePasswordStrength(password);
  if (passwordError) {
    return NextResponse.json({ error: passwordError }, { status: 400 });
  }

  const existing = await db
    .prepare("SELECT id FROM users WHERE email = ?")
    .bind(email)
    .first<{ id: string }>();

  if (existing) {
    return NextResponse.json(
      { error: "This email address is already registered. Please sign in." },
      { status: 409 }
    );
  }

  const userId = `usr_${generateRandomHex(12)}`;
  const passwordHash = await hashPassword(password);

  await db
    .prepare(
      "INSERT INTO users (id, email, password_hash, email_verified) VALUES (?, ?, ?, 1)"
    )
    .bind(userId, email, passwordHash)
    .run();

  return NextResponse.json({
    accountCreated: true,
    message: "Your account has been created successfully! You can now sign in.",
  });
}
