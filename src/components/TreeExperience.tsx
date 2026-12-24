"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Share2, Sparkles, Volume2, VolumeX } from "lucide-react";
import type { GiftGlowTree, TreeWish } from "@/types/giftglow";
import { FALLBACK_CHRISTMAS_MESSAGES } from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { playHolidayChime } from "@/lib/sound";
import { ChristmasTree } from "./ChristmasTree";
import { GiftRevealModal } from "./GiftRevealModal";
import { Snowfall } from "./Snowfall";
import { WishWall } from "./WishWall";

interface TreeExperienceProps {
  tree: GiftGlowTree;
  messages: string[];
  initialWishes?: TreeWish[];
  isDemo?: boolean;
}

export function TreeExperience({
  tree,
  messages,
  initialWishes = [],
  isDemo = false,
}: TreeExperienceProps) {
  const pool = messages.length > 0 ? messages : FALLBACK_CHRISTMAS_MESSAGES;
  const [modalOpen, setModalOpen] = useState(false);
  const [activeGiftLabel, setActiveGiftLabel] = useState("Christmas Gift");
  const [currentMessage, setCurrentMessage] = useState(pool[0]);
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const trackedViewRef = useRef(false);

  useEffect(() => {
    if (isDemo || trackedViewRef.current) return;
    const supabase = createClient();
    if (!supabase) return;
    trackedViewRef.current = true;
    supabase.rpc("increment_tree_view", { tree_slug: tree.slug }).then(() => {});
  }, [isDemo, tree.slug]);

  const pickRandomMessage = useCallback(
    (exclude?: string) => {
      if (pool.length <= 1) return pool[0];
      let next = pool[Math.floor(Math.random() * pool.length)];
      let attempts = 0;
      while (next === exclude && attempts < 6) {
        next = pool[Math.floor(Math.random() * pool.length)];
        attempts += 1;
      }
      return next;
    },
    [pool]
  );

  const handleSelectGift = (giftLabel: string) => {
    playHolidayChime(muted);
    setActiveGiftLabel(giftLabel);
    setCurrentMessage((prev) => pickRandomMessage(prev));
    setModalOpen(true);

    if (!isDemo) {
      const supabase = createClient();
      if (supabase) {
        supabase
          .rpc("increment_gift_open", { tree_slug: tree.slug })
          .then(() => {});
      }
    }
  };

  const handleNextMessage = () => {
    setCurrentMessage((prev) => pickRandomMessage(prev));
  };

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored gracefully
    }
  };

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-between px-4 py-6 sm:px-6 sm:py-8">
      <Snowfall />

      {/* Top navigation bar */}
      <header className="relative z-10 flex w-full max-w-3xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-warm-white transition hover:opacity-90"
        >
          <Sparkles className="h-5 w-5 text-gold-bright" />
          <span className="gold-text-gradient">GiftGlow</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute holiday chimes" : "Mute holiday chimes"}
            title={muted ? "Unmute chimes" : "Mute chimes"}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 bg-midnight-light/80 text-warm-white/85 transition hover:border-gold/70 hover:text-gold-bright"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-gold-bright" />
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-midnight-light/80 px-3.5 py-1.5 text-xs font-semibold text-warm-white transition hover:border-gold/70 hover:text-gold-bright"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied!
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" />
                Share Tree
              </>
            )}
          </button>

          <Link
            href="/dashboard"
            className="rounded-full bg-gradient-to-r from-gold to-gold-bright px-3.5 py-1.5 text-xs font-bold text-midnight shadow-sm transition hover:brightness-105"
          >
            Create Yours
          </Link>
        </div>
      </header>

      {/* Main tree showcase */}
      <section className="my-4 flex w-full max-w-2xl flex-col items-center text-center">
        {isDemo && (
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-emerald-deep/40 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-bright uppercase">
            Live Demo Tree
          </span>
        )}

        <h1 className="font-display text-3xl font-bold tracking-tight text-warm-white sm:text-4xl">
          <span className="gold-text-gradient">{tree.nickname}&rsquo;s</span>{" "}
          Christmas Tree
        </h1>
        <p className="mt-2 max-w-md text-sm text-warm-white/75">
          Merry Christmas! Click any glowing gift box below to reveal a holiday
          message and GCash QR code.
        </p>

        <div className="mt-4 w-full">
          <ChristmasTree onSelectGift={handleSelectGift} />
        </div>

        <WishWall
          treeId={tree.id}
          nickname={tree.nickname}
          initialWishes={initialWishes}
          isDemo={isDemo}
        />
      </section>

      {/* Footer */}
      <footer className="relative z-10 mt-8 text-center text-xs text-warm-white/50">
        Made with Christmas magic on{" "}
        <Link href="/" className="text-gold-bright hover:underline">
          GiftGlow
        </Link>
      </footer>

      {/* Gift Reveal Modal */}
      <GiftRevealModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onNextMessage={handleNextMessage}
        tree={tree}
        message={currentMessage}
        giftLabel={activeGiftLabel}
      />
    </main>
  );
}
