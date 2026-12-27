"use client";

import type { PaymentPlatformId, QrBorderStyle } from "@/types/giftglow";
import { getPaymentPlatform } from "@/lib/constants";

const BORDER_PALETTES: Record<
  QrBorderStyle,
  { bgStart: string; bgEnd: string; accent: string }
> = {
  "golden-wreath": {
    bgStart: "#F5D061",
    bgEnd: "#9A741C",
    accent: "#FDFBF7",
  },
  "emerald-ribbon": {
    bgStart: "#0D7A5F",
    bgEnd: "#043628",
    accent: "#F5D061",
  },
  "starlight-gold": {
    bgStart: "#1B2B4B",
    bgEnd: "#0B1120",
    accent: "#F5D061",
  },
  "frosted-holly": {
    bgStart: "#FDFBF7",
    bgEnd: "#D4AF37",
    accent: "#064E3B",
  },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Renders a scannable framed GCash QR card onto a canvas and downloads it as PNG.
 * Falls back to direct link download if cross-origin canvas export is blocked.
 */
export async function downloadFramedQrCard(options: {
  qrImageUrl: string;
  nickname: string;
  slug: string;
  borderStyle: QrBorderStyle;
  paymentPlatform?: PaymentPlatformId;
}): Promise<void> {
  const { qrImageUrl, nickname, slug, borderStyle, paymentPlatform = "gcash" } = options;
  const platform = getPaymentPlatform(paymentPlatform);
  const filename = `giftglow-${slug}-${platform.id}-qr.png`;

  try {
    const img = await loadImage(qrImageUrl);
    const canvas = document.createElement("canvas");
    const width = 720;
    const height = 880;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context unavailable");

    // Midnight Navy card backdrop
    ctx.fillStyle = "#0B1120";
    ctx.fillRect(0, 0, width, height);

    // Subtle top glow
    const glow = ctx.createRadialGradient(width / 2, 120, 20, width / 2, 120, 360);
    glow.addColorStop(0, "rgba(13, 122, 95, 0.35)");
    glow.addColorStop(1, "rgba(11, 17, 32, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Header text
    ctx.fillStyle = "#F5D061";
    ctx.font = "700 22px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GIFTGLOW CHRISTMAS TREE", width / 2, 72);

    ctx.fillStyle = "#FDFBF7";
    ctx.font = "700 42px Georgia, serif";
    ctx.fillText(nickname, width / 2, 128);

    // Proportionally fit QR image into available box while preserving exact aspect ratio
    const maxQrW = 440;
    const maxQrH = 480;
    const scale = Math.min(maxQrW / img.width, maxQrH / img.height);
    const drawW = Math.round(img.width * scale);
    const drawH = Math.round(img.height * scale);

    const qrPad = 26;
    const quietW = drawW + qrPad * 2;
    const quietH = drawH + qrPad * 2;
    const borderPad = 24;
    const frameW = quietW + borderPad * 2;
    const frameH = quietH + borderPad * 2;
    const frameX = Math.round((width - frameW) / 2);
    const frameY = Math.round(165 + (530 - frameH) / 2);

    const palette = BORDER_PALETTES[borderStyle] ?? BORDER_PALETTES["golden-wreath"];
    const grad = ctx.createLinearGradient(
      frameX,
      frameY,
      frameX + frameW,
      frameY + frameH
    );
    grad.addColorStop(0, palette.bgStart);
    grad.addColorStop(1, palette.bgEnd);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(frameX, frameY, frameW, frameH, 34);
    ctx.fill();

    // Pure-white quiet zone hugging the QR's natural proportions
    const quietX = frameX + borderPad;
    const quietY = frameY + borderPad;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(quietX, quietY, quietW, quietH, 22);
    ctx.fill();

    // Draw QR centered inside quiet zone
    ctx.drawImage(img, quietX + qrPad, quietY + qrPad, drawW, drawH);

    // Footer instruction
    ctx.fillStyle = "#FDFBF7";
    ctx.font = "600 24px system-ui, sans-serif";
    ctx.fillText(`Scan or Upload in ${platform.name}`, width / 2, 745);

    ctx.fillStyle = "rgba(245, 208, 97, 0.85)";
    ctx.font = "500 18px system-ui, sans-serif";
    ctx.fillText("Merry Christmas from GiftGlow", width / 2, 790);

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch {
    // Fallback: direct download of original QR image
    const link = document.createElement("a");
    link.href = qrImageUrl;
    link.download = filename;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}
