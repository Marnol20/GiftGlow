import { cookies } from "next/headers";
import type { D1Database } from "./db";

export const SESSION_COOKIE_NAME = "gg_session";
const SESSION_TTL_DAYS = 30;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex: string): Uint8Array {
  const arr = new Uint8Array(hex.length / 2);
  for (let i = 0; i < arr.length; i++) {
    arr[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return arr;
}

export function generateRandomHex(byteLength = 16): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return `${toHex(salt)}:${toHex(new Uint8Array(bits))}`;
}

export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const [saltHex, hashHex] = stored.split(":");
  if (!saltHex || !hashHex) return false;
  const salt = fromHex(saltHex);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations: 100_000,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return toHex(new Uint8Array(bits)) === hashHex;
}

export async function createSession(
  db: D1Database,
  userId: string
): Promise<string> {
  const token = generateRandomHex(24);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  await db
    .prepare(
      "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)"
    )
    .bind(token, userId, expiresAt)
    .run();

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60,
  });

  return token;
}

export interface AuthUser {
  id: string;
  email: string;
  email_verified: boolean;
  tutorial_completed: boolean;
}

export function validateEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function validatePasswordStrength(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return "Password must include at least one letter and one number.";
  }
  return null;
}

export async function sha256Hex(input: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(input)
  );
  return toHex(new Uint8Array(digest));
}

export async function canIssueAuthToken(
  db: D1Database,
  userId: string,
  type: "verify_email" | "reset_password",
  cooldownSeconds = 60
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const latest = await db
    .prepare(
      "SELECT created_at FROM auth_tokens WHERE user_id = ? AND type = ? ORDER BY created_at DESC LIMIT 1"
    )
    .bind(userId, type)
    .first<{ created_at: string }>();

  if (!latest?.created_at) return { allowed: true };

  // SQLite datetime('now') is UTC without 'Z'
  const createdMs = new Date(
    latest.created_at.includes("T")
      ? latest.created_at
      : `${latest.created_at.replace(" ", "T")}Z`
  ).getTime();
  const elapsedSec = (Date.now() - createdMs) / 1000;

  if (elapsedSec < cooldownSeconds) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(cooldownSeconds - elapsedSec),
    };
  }
  return { allowed: true };
}

export async function createAuthToken(
  db: D1Database,
  userId: string,
  type: "verify_email" | "reset_password",
  ttlHours: number
): Promise<string> {
  const rawToken = generateRandomHex(24);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(
    Date.now() + ttlHours * 60 * 60 * 1000
  ).toISOString();

  // Invalidate any previous unused tokens of the same type for this user
  await db
    .prepare(
      "UPDATE auth_tokens SET used_at = datetime('now') WHERE user_id = ? AND type = ? AND used_at IS NULL"
    )
    .bind(userId, type)
    .run();

  await db
    .prepare(
      "INSERT INTO auth_tokens (token, user_id, type, expires_at) VALUES (?, ?, ?, ?)"
    )
    .bind(tokenHash, userId, type, expiresAt)
    .run();

  return rawToken;
}

export async function getSessionUser(db: D1Database): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const row = await db
    .prepare(
      `SELECT u.id, u.email, u.email_verified, u.tutorial_completed, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ?`
    )
    .bind(token)
    .first<{
      id: string;
      email: string;
      email_verified: number;
      tutorial_completed: number;
      expires_at: string;
    }>();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    email_verified: Boolean(row.email_verified),
    tutorial_completed: Boolean(row.tutorial_completed),
  };
}
