"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Download, Gift, RefreshCw, Sparkles, X } from "lucide-react";
import type { GiftRevealTarget } from "@/types/giftglow";
import { getPaymentPlatform } from "@/lib/constants";
import { downloadFramedQrCard } from "@/lib/qrDownload";
import { QrBorderFrame } from "./QrBorderFrame";

interface GiftRevealModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNextMessage: () => void;
  target: GiftRevealTarget;
  message: string;
  giftLabel: string;
  isDemo?: boolean;
}

export function GiftRevealModal({
  isOpen,
  onClose,
  onNextMessage,
  target,
  message,
  giftLabel,
  isDemo = false,
}: GiftRevealModalProps) {
  const [downloading, setDownloading] = useState(false);
  const platform = getPaymentPlatform(target.payment_platform);

  const handleDownloadQr = async () => {
    setDownloading(true);
    try {
      await downloadFramedQrCard({
        qrImageUrl: target.qr_image_url,
        nickname: target.nickname,
        slug: target.slug,
        borderStyle: target.qr_border_style,
        paymentPlatform: target.payment_platform,
      });
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gift-reveal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="wonderland-card relative max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-3xl p-6 text-center sm:p-7"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close gift reveal"
              className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-midnight/80 text-warm-white/80 transition hover:border-gold/60 hover:text-gold-bright"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header badge */}
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-emerald-deep/50 px-3.5 py-1 text-xs font-semibold tracking-wider text-gold-bright uppercase">
              <Gift className="h-3.5 w-3.5" />
              {giftLabel} Unwrapped
            </div>

            {/* Owner / Contributor nickname */}
            <h2
              id="gift-reveal-title"
              className="font-display text-2xl font-bold tracking-tight text-warm-white sm:text-3xl"
            >
              <span className="gold-text-gradient">{target.nickname}</span>
            </h2>
            <p className="mt-1 text-xs text-warm-white/65">
              {target.roleLabel ? `${target.roleLabel} • ` : ""}
              Send a little Christmas cheer via {platform.name}
            </p>

            {/* QR Code with customized border */}
            <div className="my-5 flex justify-center">
              <QrBorderFrame
                qrImageUrl={target.qr_image_url}
                borderStyle={target.qr_border_style}
                nickname={target.nickname}
                paymentPlatform={target.payment_platform}
                isDemo={isDemo}
              />
            </div>

            {/* Randomized Christmas message */}
            <div className="rounded-2xl border border-gold/25 bg-emerald-deep/25 p-4 text-left">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gold-bright uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Christmas Message
              </div>
              <p className="text-sm leading-relaxed text-warm-white/95">
                &ldquo;{message}&rdquo;
              </p>
            </div>

            {/* Actions */}
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadQr}
                disabled={downloading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-4 py-2.5 text-sm font-bold text-midnight shadow-lg shadow-gold/20 transition hover:brightness-105 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {downloading ? "Saving..." : "Save QR"}
              </button>
              <button
                type="button"
                onClick={onNextMessage}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-gold/40 bg-midnight-light/90 px-4 py-2.5 text-sm font-semibold text-gold-bright transition hover:border-gold hover:bg-emerald-deep/40"
              >
                <RefreshCw className="h-4 w-4" />
                New Message
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
