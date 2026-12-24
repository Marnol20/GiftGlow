"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Check,
  Copy,
  ExternalLink,
  Gift,
  Heart,
  Loader2,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_QR_MIME_TYPES,
  MAX_QR_FILE_SIZE_BYTES,
  QR_BORDER_OPTIONS,
} from "@/lib/constants";
import type { GiftGlowTree, QrBorderStyle } from "@/types/giftglow";
import { QrBorderFrame } from "./QrBorderFrame";

function sanitizeSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export function TreeBuilder() {
  const router = useRouter();
  const supabase = createClient();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  const [nickname, setNickname] = useState("");
  const [slug, setSlug] = useState("");
  const [borderStyle, setBorderStyle] = useState<QrBorderStyle>("golden-wreath");
  const [qrImageUrl, setQrImageUrl] = useState<string>("/demo-qr.svg");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const [savedSlug, setSavedSlug] = useState<string | null>(null);
  const [viewCount, setViewCount] = useState(0);
  const [giftOpenCount, setGiftOpenCount] = useState(0);
  const [wishCount, setWishCount] = useState(0);
  const [customMessages, setCustomMessages] = useState<string[]>([]);
  const [newMessageInput, setNewMessageInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadUserAndTree() {
      if (!supabase) {
        if (active) setCheckingAuth(false);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);
      setUserEmail(user.email ?? null);

      const { data: existingTree } = await supabase
        .from("trees")
        .select(
          "id, slug, nickname, qr_image_url, qr_border_style, view_count, gift_open_count, custom_messages"
        )
        .eq("user_id", user.id)
        .maybeSingle();

      if (active && existingTree) {
        const tree = existingTree as GiftGlowTree;
        setNickname(tree.nickname);
        setSlug(tree.slug);
        setSavedSlug(tree.slug);
        setBorderStyle(tree.qr_border_style);
        setQrImageUrl(tree.qr_image_url);
        setViewCount(tree.view_count ?? 0);
        setGiftOpenCount(tree.gift_open_count ?? 0);
        setCustomMessages(tree.custom_messages ?? []);

        const { count } = await supabase
          .from("tree_wishes")
          .select("id", { count: "exact", head: true })
          .eq("tree_id", tree.id);

        if (active && typeof count === "number") {
          setWishCount(count);
        }
      }

      if (active) setCheckingAuth(false);
    }

    loadUserAndTree();

    return () => {
      active = false;
    };
  }, [router, supabase]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_QR_MIME_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPEG, or WEBP image of your GCash QR code.");
      return;
    }

    if (file.size > MAX_QR_FILE_SIZE_BYTES) {
      setError("QR image must be 3 MB or smaller.");
      return;
    }

    setSelectedFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!supabase || !userId) {
      setError("Please configure Supabase and sign in to save your tree.");
      return;
    }

    const cleanNickname = nickname.trim();
    const cleanSlug = sanitizeSlug(slug);

    if (cleanNickname.length < 1) {
      setError("Please enter your nickname.");
      return;
    }

    if (cleanSlug.length < 3 || cleanSlug === "demo") {
      setError("Please choose a unique link slug (at least 3 characters, not 'demo').");
      return;
    }

    setSaving(true);
    try {
      let finalQrUrl = qrImageUrl;

      if (selectedFile) {
        const ext = selectedFile.name.split(".").pop()?.toLowerCase() || "png";
        const filePath = `${userId}/gcash-qr-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from("qr-codes")
          .upload(filePath, selectedFile, {
            cacheControl: "3600",
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("qr-codes")
          .getPublicUrl(filePath);

        finalQrUrl = publicUrlData.publicUrl;
      }

      if (!finalQrUrl || finalQrUrl === "/demo-qr.svg") {
        throw new Error("Please upload your GCash QR code image before saving.");
      }

      const { error: upsertError } = await supabase.from("trees").upsert(
        {
          user_id: userId,
          nickname: cleanNickname,
          slug: cleanSlug,
          qr_image_url: finalQrUrl,
          qr_border_style: borderStyle,
          custom_messages: customMessages,
        },
        { onConflict: "user_id" }
      );

      if (upsertError) {
        if (upsertError.code === "23505") {
          throw new Error("That tree link is already taken. Try another slug!");
        }
        throw upsertError;
      }

      setQrImageUrl(finalQrUrl);
      setSelectedFile(null);
      setSavedSlug(cleanSlug);
      setSlug(cleanSlug);
      setSuccess("Your GiftGlow tree is live and ready to share!");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your tree. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCopyLink = async () => {
    if (!savedSlug) return;
    const shareUrl = `${window.location.origin}/t/${savedSlug}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-gold-bright" />
      </div>
    );
  }

  if (!supabase) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
        <div className="wonderland-card max-w-lg rounded-3xl p-8">
          <Sparkles className="mx-auto mb-3 h-8 w-8 text-gold-bright" />
          <h1 className="font-display text-2xl font-bold text-warm-white">
            Connect Supabase to Build Your Tree
          </h1>
          <p className="mt-2 text-sm text-warm-white/75">
            Copy <code>.env.example</code> to <code>.env.local</code>, add your
            Supabase URL and anon key, and run{" "}
            <code>supabase/migrations/001_initial_schema.sql</code> in your
            Supabase SQL Editor.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/demo"
              className="rounded-xl bg-gradient-to-r from-gold to-gold-bright px-5 py-2.5 text-sm font-bold text-midnight"
            >
              Try Demo Tree
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-gold/35 px-5 py-2.5 text-sm font-semibold text-warm-white"
            >
              Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-dvh w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Top Bar */}
      <header className="mb-8 flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-xl font-bold"
        >
          <Sparkles className="h-5 w-5 text-gold-bright" />
          <span className="gold-text-gradient">GiftGlow</span>
        </Link>

        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="hidden text-xs text-warm-white/60 sm:inline">
              {userEmail}
            </span>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-midnight-light/80 px-3.5 py-1.5 text-xs font-semibold text-warm-white/80 transition hover:border-gold/60 hover:text-gold-bright"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Column */}
        <section className="wonderland-card rounded-3xl p-6 sm:p-7 lg:col-span-7">
          <h1 className="font-display text-2xl font-bold text-warm-white sm:text-3xl">
            Customize Your <span className="gold-text-gradient">GiftGlow Tree</span>
          </h1>
          <p className="mt-1.5 text-sm text-warm-white/70">
            Set your nickname, upload your GCash QR code, and choose a festive
            border.
          </p>

          {error && (
            <div className="mt-4 rounded-xl border border-red-400/40 bg-red-950/50 p-3 text-xs text-red-200">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 rounded-xl border border-emerald-400/40 bg-emerald-950/60 p-3 text-xs text-emerald-200">
              {success}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            {/* Nickname */}
            <div>
              <label
                htmlFor="nickname"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
              >
                Your Nickname
              </label>
              <input
                id="nickname"
                type="text"
                required
                maxLength={50}
                value={nickname}
                onChange={(e) => {
                  setNickname(e.target.value);
                  if (!savedSlug) {
                    setSlug(sanitizeSlug(e.target.value));
                  }
                }}
                placeholder="e.g., Ate Mia, Kuya Marco, Santa's Elf"
                className="w-full rounded-xl border border-gold/25 bg-midnight/80 px-4 py-2.5 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none"
              />
            </div>

            {/* Custom Slug */}
            <div>
              <label
                htmlFor="slug"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
              >
                Shareable Tree Link
              </label>
              <div className="flex items-center overflow-hidden rounded-xl border border-gold/25 bg-midnight/80 focus-within:border-gold">
                <span className="border-r border-gold/20 bg-midnight-light/80 px-3 py-2.5 text-xs text-warm-white/55">
                  /t/
                </span>
                <input
                  id="slug"
                  type="text"
                  required
                  minLength={3}
                  maxLength={40}
                  value={slug}
                  onChange={(e) => setSlug(sanitizeSlug(e.target.value))}
                  placeholder="your-tree-name"
                  className="w-full bg-transparent px-3 py-2.5 text-sm text-warm-white placeholder:text-warm-white/35 focus:outline-none"
                />
              </div>
            </div>

            {/* GCash QR Upload */}
            <div>
              <label
                htmlFor="qr-upload"
                className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase"
              >
                Upload GCash QR Code
              </label>
              <label
                htmlFor="qr-upload"
                className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-gold/40 bg-midnight/60 px-4 py-5 text-center transition hover:border-gold hover:bg-emerald-deep/20"
              >
                <Upload className="mb-2 h-5 w-5 text-gold-bright" />
                <span className="text-sm font-medium text-warm-white">
                  {selectedFile ? selectedFile.name : "Choose GCash QR image"}
                </span>
                <span className="mt-1 text-xs text-warm-white/55">
                  PNG, JPG, or WEBP • Max 3 MB
                </span>
                <input
                  id="qr-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>

            {/* Border Style Selector */}
            <div>
              <span className="mb-2 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase">
                QR Border Style
              </span>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {QR_BORDER_OPTIONS.map((option) => {
                  const selected = borderStyle === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setBorderStyle(option.id)}
                      className={`rounded-2xl border p-3.5 text-left transition ${
                        selected
                          ? "border-gold bg-emerald-deep/40 shadow-[0_0_20px_rgba(212,175,55,0.2)]"
                          : "border-gold/20 bg-midnight/60 hover:border-gold/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-warm-white">
                          {option.name}
                        </span>
                        <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-semibold text-gold-bright">
                          {option.badge}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-warm-white/65">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Christmas Messages Pool */}
            <div>
              <span className="mb-1.5 block text-xs font-semibold tracking-wide text-warm-white/80 uppercase">
                Custom Christmas Messages (Optional)
              </span>
              <p className="mb-2 text-xs text-warm-white/55">
                Add personal holiday notes to mix into your gift reveals (up to 8).
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={200}
                  value={newMessageInput}
                  onChange={(e) => setNewMessageInput(e.target.value)}
                  placeholder="Write a personal Christmas note..."
                  className="flex-1 rounded-xl border border-gold/25 bg-midnight/80 px-3.5 py-2 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = newMessageInput.trim();
                    if (!trimmed || customMessages.length >= 8) return;
                    setCustomMessages((prev) => [...prev, trimmed]);
                    setNewMessageInput("");
                  }}
                  disabled={customMessages.length >= 8 || !newMessageInput.trim()}
                  className="inline-flex items-center gap-1 rounded-xl border border-gold/40 bg-emerald-deep/50 px-3.5 py-2 text-xs font-semibold text-gold-bright transition hover:border-gold disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              </div>
              {customMessages.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {customMessages.map((msg, idx) => (
                    <li
                      key={`${msg}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-gold/15 bg-midnight/60 px-3 py-2 text-xs text-warm-white/85"
                    >
                      <span className="truncate">&ldquo;{msg}&rdquo;</span>
                      <button
                        type="button"
                        aria-label="Remove custom message"
                        onClick={() =>
                          setCustomMessages((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-warm-white/50 transition hover:text-red-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-5 py-3 text-sm font-bold text-midnight shadow-lg shadow-gold/25 transition hover:brightness-105 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save My GiftGlow Tree
            </button>
          </form>
        </section>

        {/* Live Preview & Share Column */}
        <aside className="flex flex-col gap-5 lg:col-span-5">
          <div className="wonderland-card flex flex-col items-center rounded-3xl p-6 text-center">
            <span className="mb-3 text-xs font-semibold tracking-wider text-gold-bright uppercase">
              Live QR Reveal Preview
            </span>
            <p className="mb-4 font-display text-xl font-bold text-warm-white">
              {nickname.trim() || "Your Nickname"}
            </p>
            <QrBorderFrame
              qrImageUrl={previewUrl || qrImageUrl}
              borderStyle={borderStyle}
              nickname={nickname.trim() || "Your Nickname"}
              size="sm"
            />
          </div>

          {savedSlug && (
            <div className="wonderland-card grid grid-cols-3 gap-2 rounded-3xl p-4 text-center">
              <div className="rounded-2xl bg-midnight/70 p-3">
                <BarChart3 className="mx-auto mb-1 h-4 w-4 text-gold-bright" />
                <div className="font-display text-xl font-bold text-warm-white">
                  {viewCount}
                </div>
                <div className="text-[10px] tracking-wide text-warm-white/60 uppercase">
                  Views
                </div>
              </div>
              <div className="rounded-2xl bg-midnight/70 p-3">
                <Gift className="mx-auto mb-1 h-4 w-4 text-emerald-400" />
                <div className="font-display text-xl font-bold text-warm-white">
                  {giftOpenCount}
                </div>
                <div className="text-[10px] tracking-wide text-warm-white/60 uppercase">
                  Unwrapped
                </div>
              </div>
              <div className="rounded-2xl bg-midnight/70 p-3">
                <Heart className="mx-auto mb-1 h-4 w-4 text-gold-bright" />
                <div className="font-display text-xl font-bold text-warm-white">
                  {wishCount}
                </div>
                <div className="text-[10px] tracking-wide text-warm-white/60 uppercase">
                  Wishes
                </div>
              </div>
            </div>
          )}

          {savedSlug && (
            <div className="wonderland-card rounded-3xl p-5">
              <h2 className="font-display text-lg font-semibold text-warm-white">
                Share Your Tree
              </h2>
              <p className="mt-1 text-xs text-warm-white/65">
                Send this link to friends &amp; family so they can unwrap a gift:
              </p>
              <div className="mt-3 flex items-center gap-2">
                <code className="flex-1 truncate rounded-xl border border-gold/20 bg-midnight/90 px-3 py-2 text-xs text-gold-bright">
                  /t/{savedSlug}
                </code>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-gold/40 bg-midnight-light px-3 py-2 text-xs font-semibold text-warm-white transition hover:border-gold hover:text-gold-bright"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              <Link
                href={`/t/${savedSlug}`}
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-gold/35 bg-emerald-deep/40 px-4 py-2.5 text-xs font-semibold text-gold-bright transition hover:border-gold"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open My Live Tree
              </Link>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
