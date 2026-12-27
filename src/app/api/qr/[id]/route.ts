import { getDB } from "@/lib/cloudflare/db";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const db = await getDB();
  if (!db) {
    return new Response("Database unavailable", { status: 503 });
  }

  const row = await db
    .prepare("SELECT mime_type, data_base64 FROM qr_images WHERE id = ?")
    .bind(id)
    .first<{ mime_type: string; data_base64: string }>();

  if (!row) {
    return new Response("Not found", { status: 404 });
  }

  const binary = atob(row.data_base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  return new Response(bytes, {
    headers: {
      "Content-Type": row.mime_type,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
