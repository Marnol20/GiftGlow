"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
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
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_QR_MIME_TYPES,
  APP_LIMITS,
  DEFAULT_GIFT_STYLE,
  MAX_QR_FILE_SIZE_BYTES,
  PAYMENT_PLATFORMS,
  QR_BORDER_OPTIONS,
} from "@/lib/constants";
import { mergeGiftStyle, randomizeGiftStyle } from "@/lib/customization";
import type {
  GiftStyleConfig,
  PaymentPlatformId,
  QrBorderStyle,
  TreeContributor,
} from "@/types/giftglow";
import { QrBorderFrame } from "./QrBorderFrame";

interface ContributorJoinFormProps {
  treeId: string;
  treeSlug: string;
  treeOwnerNickname: string;
  requireApproval: boolean;
  activeContributorCount: number;
}

export function ContributorJoinForm({
  treeId,
  treeSlug,
  treeOwnerNickname,
  requireApproval,
  activeContributorCount,
}: ContributorJoinFormProps) {
  const supabase = createClient();

  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [existingId, setExistingId] = useState<string | null>(null);
  const [status, setStatus] = useState<"approved" | "pending" | null>(null);

  const [nickname, setNickname] = useState("");
  const [paymentPlatform, setPaymentPlatform] =
    useState<PaymentPlatformId>("gcash");
  const [borderStyle, setBorderStyle] = useState<QrBorderStyle>("golden-wreath");
  const [giftStyle, setGiftStyle] = useState<GiftStyleConfig>(DEFAULT_GIFT_STYLE);
  const [qrImageUrl, setQrImageUrl] = useState("/demo-qr.svg");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const isLimitReached =
    !existingId && activeContributorCount >= APP_LIMITS.maxContributorsPerTree;

  useEffect(() => {
    let active = true;
    async function loadSession() {
      if (!supabase) {
        if (active) setChecking(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        setUserId(user.id);
        const { data: existing } = await supabase
          .from("tree_contributors")
          .select(
            "id, nickname, payment_platform, qr_image_url, qr_border_style, gift_style, status"
          )
          .eq("tree_id", treeId)
          .eq("user_id", user.id)
          .maybeSingle();

        if (active && existing) {
          const c = existing as TreeContributor;
          setExistingId(c.id);
          setNickname(c.nickname);
          setPaymentPlatform(c.payment_platform);
          setQrImageUrl(c.qr_image_url);
          setBorderStyle(c.qr_border_style);
          setGiftStyle(mergeGiftStyle(c.gift_style));
          setStatus(c.status === "pending" ? "pending" : "approved");
        }
      }
      if (active) setChecking(false);
    }

    loadSession();
    return () => {
      active = false;
    };
  }, [supabase, treeId]);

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

    if (!supabase || !userId) {
      setError("Please sign in first to add your gift to this tree.");
      return;
    }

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
        const ext = selectedFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `${userId}/contrib-${treeId}-${Date.now()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("qr-codes")
          .upload(filePath, selectedFile, { cacheControl: "3600", upsert: true });
        if (uploadError) throw uploadError;
        const { data: pub } = supabase.storage
          .from("qr-codes")
          .getPublicUrl(filePath);
        finalQrUrl = pub.publicUrl;
      }

      if (!finalQrUrl || finalQrUrl === "/demo-qr.svg") {
        throw new Error("Please upload your payment QR code before joining.");
      }

      const nextStatus = existingId
        ? status ?? "approved"
        : requireApproval
          ? "pending"
          : "approved";

      const { data, error: upsertError } = await supabase
        .from("tree_contributors")
        .upsert(
          {
            tree_id: treeId,
            user_id: userId,
            nickname: cleanName,
            payment_platform: paymentPlatform,
            qr_image_url: finalQrUrl,
            qr_border_style: borderStyle,
            gift_style: giftStyle,
            status: nextStatus,
          },
          { onConflict: "tree_id,user_id" }
        )
        .select("id, status")
        .single();

      if (upsertError) throw upsertError;
      if (data) {
        setExistingId(data.id);
        setStatus(data.status === "pending" ? "pending" : "approved");
      }

      setQrImageUrl(finalQrUrl);
      setSelectedFile(null);
      setSuccess(
        nextStatus === "pending"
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
    if (!supabase || !existingId) return;
    setLeaving(true);
    setError(null);
    try {
      const { error: delError } = await supabase
        .from("tree_contributors")
        .delete()
        .eq("id", existingId);
      if (delError) throw delError;
      setExistingId(null);
      setStatus(null);
      setSuccess("You have left this Christmas tree.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not leave tree.");
    } finally {
      setLeaving(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold-bright" />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="wonderland-card mx-auto max-w-md rounded-3xl p-7 text-center">
        <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-bright" />
        <h2 className="font-display text-2xl font-bold text-warm-white">
          Sign In to Join {treeOwnerNickname}&rsquo;s Tree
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
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <section className="wonderland-card rounded-3xl p-6 sm:p-7 lg:col-span-7">
        <div className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-emerald-deep/45 px-3 py-1 text-[11px] font-semibold text-gold-bright uppercase">
          Contributor Invite • {activeContributorCount} /{" "}
          {APP_LIMITS.maxContributorsPerTree} Joined
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold text-warm-white sm:text-3xl">
          Add Your Gift to{" "}
          <span className="gold-text-gradient">{treeOwnerNickname}&rsquo;s</span>{" "}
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
              onChange={(e) => setNickname(e.target.value)}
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
                {selectedFile ? selectedFile.name : "Choose QR image (PNG/JPG/WEBP)"}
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

          {/* QR Border */}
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

          {/* Gift Box Appearance */}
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
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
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

      {/* Live Preview */}
      <aside className="flex flex-col gap-5 lg:col-span-5">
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
            href={`/t/${treeSlug}`}
            className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-gold/35 bg-emerald-deep/40 px-4 py-2 text-xs font-semibold text-gold-bright hover:border-gold"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            View Public Tree
          </Link>
        </div>
      </aside>
    </div>
  );
}
