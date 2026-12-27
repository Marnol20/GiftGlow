"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogIn,
  Shuffle,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import {
  ALLOWED_QR_MIME_TYPES,
  APP_LIMITS,
  DEFAULT_GIFT_STYLE,
  MAX_QR_FILE_SIZE_BYTES,
  PAYMENT_PLATFORMS,
  QR_BORDER_OPTIONS,
} from "@/lib/constants";
import {
  mergeGiftStyle,
  mergeTreeConfig,
  randomizeGiftStyle,
} from "@/lib/customization";
import type {
  GiftGlowTree,
  GiftStyleConfig,
  PaymentPlatformId,
  QrBorderStyle,
  TreeContributor,
} from "@/types/giftglow";
import { CelebrationCanvas } from "./CelebrationCanvas";
import type { TreeGiftItem } from "./ChristmasTree";
import { QrBorderFrame } from "./QrBorderFrame";
import { Snowfall } from "./Snowfall";

interface ContributorJoinFormProps {
  tree: GiftGlowTree;
  otherContributors: TreeContributor[];
  activeContributorCount: number;
  initialUserId: string | null;
  initialContribution: TreeContributor | null;
}

export function ContributorJoinForm({
  tree,
  otherContributors,
  activeContributorCount,
  initialUserId,
  initialContribution,
}: ContributorJoinFormProps) {
  const [existingId, setExistingId] = useState<string | null>(
    initialContribution?.id ?? null
  );
  const [hasLeft, setHasLeft] = useState(false);
  const [nickname, setNickname] = useState(initialContribution?.nickname ?? "");
  const [paymentPlatform, setPaymentPlatform] = useState<PaymentPlatformId>(
    initialContribution?.payment_platform ?? "gcash"
  );
  const [borderStyle, setBorderStyle] = useState<QrBorderStyle>(
    initialContribution?.qr_border_style ?? "golden-wreath"
  );
  const [giftStyle, setGiftStyle] = useState<GiftStyleConfig>(
    initialContribution
      ? mergeGiftStyle(initialContribution.gift_style)
      : DEFAULT_GIFT_STYLE
  );
  const [qrImageUrl, setQrImageUrl] = useState(
    initialContribution?.qr_image_url ?? "/demo-qr.svg"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedPreviewGift, setSelectedPreviewGift] = useState<string | null>(
    null
  );

  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isLimitReached =
    !existingId && activeContributorCount >= APP_LIMITS.maxContributorsPerTree;

  const mergedTreeConfig = useMemo(
    () => mergeTreeConfig(tree.tree_config),
    [tree.tree_config]
  );

  // Real-time reactive gift list combining owner + other participants + user's live gift
  const liveTreeGifts: TreeGiftItem[] = useMemo(() => {
    const ownerGift: TreeGiftItem = {
      id: `owner-${tree.id}`,
      label: `${tree.nickname}'s Gift (Owner)`,
      ownerName: tree.nickname,
      style: mergeGiftStyle(tree.owner_gift_style),
    };

    const participantGifts: TreeGiftItem[] = otherContributors.map((c) => ({
      id: c.id,
      label: `${c.nickname}'s Gift`,
      ownerName: c.nickname,
      style: mergeGiftStyle(c.gift_style),
    }));

    const items = [ownerGift, ...participantGifts];

    if (!hasLeft) {
      const userLabel = nickname.trim() || "Your Gift";
      items.push({
        id: existingId ?? "live-user-gift",
        label: `${userLabel} (You)`,
        ownerName: `${userLabel} ★`,
        highlighted: true,
        style: giftStyle,
      });
    }

    return items.slice(0, APP_LIMITS.maxGiftBoxesPerTree);
  }, [existingId, giftStyle, hasLeft, nickname, otherContributors, tree]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_QR_MIME_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPG, or WEBP image.");
      return;
    }
    if (file.size > MAX_QR_FILE_SIZE_BYTES) {
      setError("QR image must be 3 MB or smaller.");
      return;
    }
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (isLimitReached) {
      setError(
        `This tree has reached the maximum limit of ${APP_LIMITS.maxContributorsPerTree} contributors.`
      );
      return;
    }

    const cleanName = nickname.trim();
    if (!cleanName) {
      setError("Please enter your nickname.");
      return;
    }

    setSaving(true);
    try {
      let finalQrUrl = qrImageUrl;
      if (selectedFile) {
        const fd = new FormData();
        fd.append("file", selectedFile);
        const upRes = await fetch("/api/qr/upload", {
          method: "POST",
          body: fd,
        });
        const upData = (await upRes.json()) as { url?: string; error?: string };
        if (!upRes.ok || !upData.url) {
          throw new Error(upData.error || "Failed to upload QR code.");
        }
        finalQrUrl = upData.url;
      }

      if (!finalQrUrl || finalQrUrl === "/demo-qr.svg") {
        throw new Error("Please upload your payment QR code before joining.");
      }

      const res = await fetch("/api/contributors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tree_id: tree.id,
          nickname: cleanName,
          payment_platform: paymentPlatform,
          qr_image_url: finalQrUrl,
          qr_border_style: borderStyle,
          gift_style: giftStyle,
        }),
      });
      const data = (await res.json()) as {
        id?: string;
        status?: string;
        error?: string;
      };
      if (!res.ok) {
        throw new Error(data.error || "Could not save your contribution.");
      }

      if (data.id) setExistingId(data.id);
      setHasLeft(false);
      setQrImageUrl(finalQrUrl);
      setSelectedFile(null);
      setSuccess(
        data.status === "pending" || (!existingId && Boolean(tree.require_approval))
          ? "Your gift was submitted and is waiting for the tree owner's approval!"
          : "Your gift is now live under the Christmas tree!"
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your contribution."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLeave = async () => {
    if (!existingId) return;
    setLeaving(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/contributors?id=${encodeURIComponent(existingId)}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Could not leave tree.");
      setExistingId(null);
      setHasLeft(true);
      setSuccess("You have left this Christmas tree.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not leave tree.");
    } finally {
      setLeaving(false);
    }
  };

  if (!initialUserId) {
    return (
      <div className="wonderland-card relative z-10 mx-auto max-w-md rounded-3xl p-7 text-center">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-bright" />
        <h2 className="font-display text-2xl font-bold text-warm-white">
          Sign In to Join {tree.nickname}&rsquo;s Tree
        </h2>
        <p className="mt-2 text-sm text-warm-white/75">
          Sign in so only you can manage your payment QR code and gift box on
          this tree.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-6 py-3 text-sm font-bold text-midnight shadow-lg shadow-gold/20"
        >
          <LogIn className="h-4 w-4" />
          Sign In / Create Account
        </Link>
      </div>
    );
  }

  return (
    <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <Snowfall intensity={mergedTreeConfig.snowIntensity} />

      {/* RIGHT SIDE on Desktop / TOP on Mobile: Real-Time Shared Christmas Tree Preview + QR Preview */}
      <aside className="order-first flex flex-col gap-5 lg:order-last lg:col-span-6">
        <div className="wonderland-card flex flex-col items-center rounded-3xl p-5 text-center sm:p-6">
          <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-gold/35 bg-emerald-deep/45 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-bright uppercase">
            <Sparkles className="h-3 w-3" />
            Live Shared Christmas Tree Preview
          </div>
          <p className="mt-1 text-xs text-warm-white/65">
            Your gift (highlighted in gold) updates instantly as you customize.
          </p>

          <div className="mt-2 w-full">
            <CelebrationCanvas
              occasion={tree.occasion ?? "christmas"}
              occasionLabel={tree.occasion_label}
              config={mergedTreeConfig}
              gifts={liveTreeGifts}
              onSelectGift={(gift) => setSelectedPreviewGift(gift.label)}
              compact
            />
          </div>

          {selectedPreviewGift && (
            <p className="mt-2 rounded-full border border-gold/30 bg-midnight/85 px-3 py-1 text-xs font-medium text-gold-bright">
              Selected: {selectedPreviewGift}
            </p>
          )}
        </div>

        <div className="wonderland-card flex flex-col items-center rounded-3xl p-6 text-center">
          <span className="mb-2 text-xs font-semibold tracking-wider text-gold-bright uppercase">
            Preview Your Contribution
          </span>
          <p className="mb-4 font-display text-xl font-bold text-warm-white">
            {nickname.trim() || "Your Nickname"}
          </p>
          <QrBorderFrame
            qrImageUrl={previewUrl || qrImageUrl}
            borderStyle={borderStyle}
            nickname={nickname.trim() || "Your Nickname"}
            paymentPlatform={paymentPlatform}
            size="sm"
          />
          <Link
            href={`/t/${tree.slug}`}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-gold/35 bg-emerald-deep/40 px-4 py-2 text-xs font-semibold text-gold-bright hover:border-gold"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Tree
          </Link>
        </div>
      </aside>

      {/* LEFT SIDE on Desktop / BELOW on Mobile: Gift Customization Form */}
      <section className="wonderland-card rounded-3xl p-6 sm:p-7 lg:col-span-6">
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-emerald-deep/45 px-3 py-1 text-[11px] font-semibold text-gold-bright uppercase">
          Contributor Invite • {activeContributorCount} /{" "}
          {APP_LIMITS.maxContributorsPerTree} Joined
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-warm-white sm:text-3xl">
          Add Your Gift to{" "}
          <span className="gold-text-gradient">{tree.nickname}&rsquo;s</span>{" "}
          Tree
        </h1>

        {isLimitReached && (
          <div className="mt-4 rounded-xl border border-gold/40 bg-gold/10 p-3.5 text-xs text-gold-bright">
            This tree has reached its maximum limit of{" "}
            {APP_LIMITS.maxContributorsPerTree} contributors.
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-red-400/40 bg-red-950/50 p-3 text-xs text-red-200">
            {error}
          </div>
        )}

        {success && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-950/60 p-3 text-xs text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="contrib-nickname"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
            >
              Your Nickname
            </label>
            <input
              id="contrib-nickname"
              type="text"
              required
              maxLength={50}
              value={nickname}
              onChange={(e) => {
                setNickname(e.target.value);
                if (hasLeft) setHasLeft(false);
              }}
              placeholder="e.g., Tita Grace, Kuya Paolo"
              className="w-full rounded-xl border border-gold/25 bg-midnight/80 px-4 py-2.5 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="contrib-platform"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
            >
              Payment Platform
            </label>
            <select
              id="contrib-platform"
              value={paymentPlatform}
              onChange={(e) =>
                setPaymentPlatform(e.target.value as PaymentPlatformId)
              }
              className="w-full rounded-xl border border-gold/25 bg-midnight/90 px-4 py-2.5 text-sm text-warm-white focus:border-gold focus:outline-none"
            >
              {PAYMENT_PLATFORMS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="contrib-qr"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
            >
              Upload Your Payment QR Code
            </label>
            <label
              htmlFor="contrib-qr"
              className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gold/40 bg-midnight/60 px-4 py-4 text-center transition hover:border-gold"
            >
              <Upload className="mb-1.5 h-5 w-5 text-gold-bright" />
              <span className="text-sm font-medium text-warm-white">
                {selectedFile
                  ? selectedFile.name
                  : "Choose QR image (PNG/JPG/WEBP)"}
              </span>
              <input
                id="contrib-qr"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase">
              QR Border Style
            </span>
            <div className="grid grid-cols-2 gap-2">
              {QR_BORDER_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBorderStyle(opt.id)}
                  className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                    borderStyle === opt.id
                      ? "border-gold bg-emerald-deep/45 text-gold-bright"
                      : "border-gold/20 bg-midnight/60 text-warm-white/80"
                  }`}
                >
                  {opt.name}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-gold/20 bg-midnight/50 p-3.5">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-gold-bright uppercase">
                Your Gift Box Style
              </span>
              <button
                type="button"
                onClick={() => setGiftStyle(randomizeGiftStyle())}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-deep/60 px-2.5 py-1 text-[11px] font-semibold text-gold-bright"
              >
                <Shuffle className="h-3 w-3" />
                Shuffle
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
                Wrap
                <input
                  type="color"
                  value={giftStyle.wrapColor}
                  onChange={(e) =>
                    setGiftStyle({ ...giftStyle, wrapColor: e.target.value })
                  }
                  className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
                Ribbon
                <input
                  type="color"
                  value={giftStyle.ribbonColor}
                  onChange={(e) =>
                    setGiftStyle({ ...giftStyle, ribbonColor: e.target.value })
                  }
                  className="h-8 w-full cursor-pointer rounded-lg border border-gold/25 bg-midnight"
                />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
                Bow
                <select
                  value={giftStyle.bowStyle}
                  onChange={(e) =>
                    setGiftStyle({
                      ...giftStyle,
                      bowStyle: e.target.value as GiftStyleConfig["bowStyle"],
                    })
                  }
                  className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
                >
                  <option value="classic">Classic</option>
                  <option value="double">Double</option>
                  <option value="star">Star</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-warm-white/75">
                Pattern
                <select
                  value={giftStyle.pattern}
                  onChange={(e) =>
                    setGiftStyle({
                      ...giftStyle,
                      pattern: e.target.value as GiftStyleConfig["pattern"],
                    })
                  }
                  className="h-8 rounded-lg border border-gold/25 bg-midnight px-2 text-xs text-warm-white"
                >
                  <option value="solid">Solid</option>
                  <option value="stripes">Stripes</option>
                  <option value="dots">Dots</option>
                  <option value="sparkle">Sparkle</option>
                </select>
              </label>
              <label className="flex items-center gap-1.5 pt-4 text-xs text-warm-white/85">
                <input
                  type="checkbox"
                  checked={giftStyle.glowEffect}
                  onChange={(e) =>
                    setGiftStyle({ ...giftStyle, glowEffect: e.target.checked })
                  }
                  className="h-4 w-4 accent-gold"
                />
                Glow
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="submit"
              disabled={saving || isLimitReached}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-5 py-3 text-sm font-bold text-midnight shadow-lg shadow-gold/20 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {existingId ? "Update My Contribution" : "Join Christmas Tree"}
            </button>

            {existingId && (
              <button
                type="button"
                onClick={handleLeave}
                disabled={leaving}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-xs font-semibold text-red-200 transition hover:bg-red-950/70"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {leaving ? "Leaving..." : "Leave Tree"}
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}
