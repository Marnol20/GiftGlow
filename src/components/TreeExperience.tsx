"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Check,
  Palette,
  Share2,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type {
  GiftGlowTree,
  GiftRevealTarget,
  GiftStyleConfig,
  TreeConfig,
  TreeContributor,
  TreeWish,
} from "@/types/giftglow";
import {
  APP_LIMITS,
  FALLBACK_CHRISTMAS_MESSAGES,
} from "@/lib/constants";
import { createClient } from "@/lib/supabase/client";
import { playHolidayChime } from "@/lib/sound";
import {
  getBackgroundGradient,
  mergeGiftStyle,
  mergeTreeConfig,
  randomizeGiftStyle,
} from "@/lib/customization";
import { ChristmasTree, type TreeGiftItem } from "./ChristmasTree";
import { GiftRevealModal } from "./GiftRevealModal";
import { Snowfall } from "./Snowfall";
import { TreeCustomizerPanel } from "./TreeCustomizerPanel";
import { WishWall } from "./WishWall";

interface TreeExperienceProps {
  tree: GiftGlowTree;
  contributors?: TreeContributor[];
  messages: string[];
  initialWishes?: TreeWish[];
  isDemo?: boolean;
}

export function TreeExperience({
  tree,
  contributors = [],
  messages,
  initialWishes = [],
  isDemo = false,
}: TreeExperienceProps) {
  const pool = messages.length > 0 ? messages : FALLBACK_CHRISTMAS_MESSAGES;
  const [modalOpen, setModalOpen] = useState(false);
  const [activeGiftLabel, setActiveGiftLabel] = useState("Christmas Gift");
  const [activeTarget, setActiveTarget] = useState<GiftRevealTarget>({
    nickname: tree.nickname,
    slug: tree.slug,
    payment_platform: tree.payment_platform ?? "gcash",
    qr_image_url: tree.qr_image_url,
    qr_border_style: tree.qr_border_style,
    roleLabel: "Tree Owner",
  });
  const [currentMessage, setCurrentMessage] = useState(pool[0]);
  const [copied, setCopied] = useState(false);
  const [muted, setMuted] = useState(false);
  const trackedViewRef = useRef(false);

  // Demo sandbox state (never persisted to production)
  const [demoSandboxOpen, setDemoSandboxOpen] = useState(false);
  const [liveConfig, setLiveConfig] = useState<TreeConfig>(() =>
    mergeTreeConfig(tree.tree_config)
  );
  const [ownerGiftStyle, setOwnerGiftStyle] = useState<GiftStyleConfig>(() =>
    mergeGiftStyle(tree.owner_gift_style)
  );
  const [shuffledStyles, setShuffledStyles] = useState<
    Record<string, GiftStyleConfig>
  >({});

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

  // Build gift box items for owner + approved contributors (capped at maxGiftBoxesPerTree)
  const giftItems: TreeGiftItem[] = useMemo(() => {
    const ownerItem: TreeGiftItem = {
      id: `owner-${tree.id}`,
      label: `${tree.nickname}'s Gift`,
      ownerName: tree.nickname,
      style: ownerGiftStyle,
      target: {
        nickname: tree.nickname,
        slug: tree.slug,
        payment_platform: tree.payment_platform ?? "gcash",
        qr_image_url: tree.qr_image_url,
        qr_border_style: tree.qr_border_style,
        roleLabel: "Tree Owner",
      },
    };

    const contributorItems: TreeGiftItem[] = contributors.map((c) => ({
      id: c.id,
      label: `${c.nickname}'s Gift`,
      ownerName: c.nickname,
      style: shuffledStyles[c.id] ?? mergeGiftStyle(c.gift_style),
      target: {
        nickname: c.nickname,
        slug: tree.slug,
        payment_platform: c.payment_platform,
        qr_image_url: c.qr_image_url,
        qr_border_style: c.qr_border_style,
        roleLabel: "Contributor",
      },
    }));

    return [ownerItem, ...contributorItems].slice(
      0,
      APP_LIMITS.maxGiftBoxesPerTree
    );
  }, [contributors, ownerGiftStyle, shuffledStyles, tree]);

  const handleSelectGift = (gift: TreeGiftItem) => {
    playHolidayChime(muted);
    setActiveGiftLabel(gift.label);
    if (gift.target) {
      setActiveTarget(gift.target);
    }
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

  const handleShuffleDemoGifts = () => {
    const nextMap: Record<string, GiftStyleConfig> = {};
    contributors.forEach((c) => {
      nextMap[c.id] = randomizeGiftStyle();
    });
    setShuffledStyles(nextMap);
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
    <main
      className="relative flex min-h-dvh flex-col items-center justify-between px-4 py-6 sm:px-6 sm:py-8"
      style={{ background: getBackgroundGradient(liveConfig.backgroundStyle) }}
    >
      <Snowfall intensity={liveConfig.snowIntensity} />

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
      <section className="relative z-10 my-4 flex w-full max-w-2xl flex-col items-center text-center">
        <div className="mb-2 flex flex-wrap items-center justify-center gap-2">
          {isDemo && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-emerald-deep/40 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-bright uppercase">
              Interactive Demo Mode (Sample Data Only)
            </span>
          )}
          {contributors.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-midnight/75 px-3 py-1 text-[11px] font-semibold text-warm-white/85">
              <Users className="h-3 w-3 text-gold-bright" />
              {contributors.length + 1} Gift Boxes
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl font-bold tracking-tight text-warm-white sm:text-4xl">
          <span className="gold-text-gradient">{tree.nickname}&rsquo;s</span>{" "}
          Christmas Tree
        </h1>
        <p className="mt-2 max-w-md text-sm text-warm-white/75">
          {tree.greeting ||
            "Merry Christmas! Click any glowing gift box below to reveal a holiday message and payment QR code."}
        </p>

        {/* Demo Sandbox Customizer Toggle */}
        {isDemo && (
          <div className="mt-4 w-full max-w-xl">
            <button
              type="button"
              onClick={() => setDemoSandboxOpen((o) => !o)}
              className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-emerald-deep/50 px-4 py-1.5 text-xs font-semibold text-gold-bright transition hover:border-gold"
            >
              <Palette className="h-3.5 w-3.5" />
              {demoSandboxOpen
                ? "Hide Demo Customizer"
                : "Try Live Tree & Gift Customizer"}
            </button>

            {demoSandboxOpen && (
              <div className="wonderland-card mt-3 rounded-3xl p-4 text-left sm:p-5">
                <TreeCustomizerPanel
                  treeConfig={liveConfig}
                  giftStyle={ownerGiftStyle}
                  onChangeTreeConfig={setLiveConfig}
                  onChangeGiftStyle={setOwnerGiftStyle}
                  onShuffleAllGifts={handleShuffleDemoGifts}
                />
                <p className="mt-3 text-[11px] text-warm-white/55">
                  Demo sandbox changes are local to your browser and never saved
                  to production.
                </p>
              </div>
            )}
          </div>
        )}

        <div className="mt-4 w-full">
          <ChristmasTree
            config={liveConfig}
            gifts={giftItems}
            onSelectGift={handleSelectGift}
          />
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
        target={activeTarget}
        message={currentMessage}
        giftLabel={activeGiftLabel}
        isDemo={isDemo}
      />
    </main>
  );
}
