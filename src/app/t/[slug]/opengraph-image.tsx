import { ImageResponse } from "next/og";
import { getDB } from "@/lib/cloudflare/db";
import { DEMO_TREE } from "@/lib/constants";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();
  let nickname = normalizedSlug === "demo" ? DEMO_TREE.nickname : normalizedSlug;

  if (normalizedSlug !== "demo") {
    const db = await getDB();
    if (db) {
      const row = await db
        .prepare("SELECT nickname FROM trees WHERE slug = ?")
        .bind(normalizedSlug)
        .first<{ nickname: string }>();
      if (row?.nickname) {
        nickname = row.nickname;
      }
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #064E3B 0%, #0B1120 55%, #070B14 100%)",
          color: "#FDFBF7",
          padding: "60px",
          border: "12px solid #D4AF37",
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 6,
            color: "#F5D061",
            textTransform: "uppercase",
            marginBottom: 24,
            fontWeight: 700,
          }}
        >
          ★ GIFTGLOW CHRISTMAS TREE ★
        </div>
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            textAlign: "center",
            lineHeight: 1.1,
            color: "#FDFBF7",
          }}
        >
          {nickname}&apos;s Tree
        </div>
        <div
          style={{
            fontSize: 30,
            marginTop: 28,
            color: "rgba(253, 251, 247, 0.82)",
            textAlign: "center",
          }}
        >
          Tap a glowing gift box to reveal a holiday message &amp; payment QR
        </div>
      </div>
    ),
    { ...size }
  );
}
