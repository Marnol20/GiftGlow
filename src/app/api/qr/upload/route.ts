import { NextResponse } from "next/server";
import { getDB } from "@/lib/cloudflare/db";
import { generateRandomHex, getSessionUser } from "@/lib/cloudflare/auth";
import {
  ALLOWED_QR_MIME_TYPES,
  MAX_QR_FILE_SIZE_BYTES,
} from "@/lib/constants";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export async function POST(request: Request) {
  const db = await getDB();
  if (!db) {
    return NextResponse.json(
      { error: "Cloudflare D1 database binding is unavailable." },
      { status: 503 }
    );
  }

  const user = await getSessionUser(db);
  if (!user) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (!ALLOWED_QR_MIME_TYPES.includes(file.type)) {
    return NextResponse.json(
      { error: "Only PNG, JPEG, and WEBP images are allowed." },
      { status: 400 }
    );
  }

  if (file.size > MAX_QR_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "QR image must be 3 MB or smaller." },
      { status: 400 }
    );
  }

  const buffer = await file.arrayBuffer();
  const base64 = arrayBufferToBase64(buffer);
  const id = `qr_${generateRandomHex(12)}`;

  await db
    .prepare(
      "INSERT INTO qr_images (id, user_id, mime_type, data_base64) VALUES (?, ?, ?, ?)"
    )
    .bind(id, user.id, file.type, base64)
    .run();

  return NextResponse.json({ url: `/api/qr/${id}` });
}
