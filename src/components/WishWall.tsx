"use client";

import { FormEvent, useState } from "react";
import { Heart, Loader2, MessageSquareHeart, Send } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { TreeWish, WishReaction } from "@/types/giftglow";

const REACTION_OPTIONS: { id: WishReaction; label: string; emoji: string }[] = [
  { id: "sent-gift", label: "Sent a Gift!", emoji: "🎁" },
  { id: "merry-christmas", label: "Merry Christmas!", emoji: "🎄" },
  { id: "blessed", label: "God Bless!", emoji: "✨" },
  { id: "warm-hugs", label: "Warm Hugs!", emoji: "❤️" },
];

const DEMO_INITIAL_WISHES: TreeWish[] = [
  {
    id: "demo-wish-1",
    tree_id: "demo-tree-001",
    visitor_name: "Tita Clara",
    message: "Merry Christmas! Sent a little pamasko via GCash. Stay blessed!",
    reaction: "sent-gift",
    created_at: new Date().toISOString(),
  },
  {
    id: "demo-wish-2",
    tree_id: "demo-tree-001",
    visitor_name: "Jules",
    message: "Your glowing tree looks so magical! Happy holidays!",
    reaction: "merry-christmas",
    created_at: new Date().toISOString(),
  },
];

interface WishWallProps {
  treeId: string;
  nickname: string;
  initialWishes: TreeWish[];
  isDemo?: boolean;
}

export function WishWall({
  treeId,
  nickname,
  initialWishes,
  isDemo = false,
}: WishWallProps) {
  const supabase = createClient();
  const [wishes, setWishes] = useState<TreeWish[]>(
    isDemo && initialWishes.length === 0 ? DEMO_INITIAL_WISHES : initialWishes
  );
  const [visitorName, setVisitorName] = useState("");
  const [message, setMessage] = useState("");
  const [reaction, setReaction] = useState<WishReaction>("merry-christmas");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);
  const [lastSubmittedAt, setLastSubmittedAt] = useState<number>(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedNotice(false);

    if (Date.now() - lastSubmittedAt < 10_000) {
      setError("Please wait a few seconds before posting another wish.");
      return;
    }

    const cleanName = visitorName.trim();
    const cleanMsg = message.trim();

    if (!cleanName || !cleanMsg) {
      setError("Please enter your name and a short Christmas wish.");
      return;
    }

    setSubmitting(true);
    try {
      if (isDemo || !supabase) {
        const localWish: TreeWish = {
          id: `local-${Date.now()}`,
          tree_id: treeId,
          visitor_name: cleanName,
          message: cleanMsg,
          reaction,
          created_at: new Date().toISOString(),
        };
        setWishes((prev) => [localWish, ...prev]);
      } else {
        const { data, error: insertError } = await supabase
          .from("tree_wishes")
          .insert({
            tree_id: treeId,
            visitor_name: cleanName,
            message: cleanMsg,
            reaction,
          })
          .select("id, tree_id, visitor_name, message, reaction, created_at")
          .single();

        if (insertError) throw insertError;
        if (data) {
          setWishes((prev) => [data as TreeWish, ...prev]);
        }
      }

      setVisitorName("");
      setMessage("");
      setLastSubmittedAt(Date.now());
      setSubmittedNotice(true);
      setTimeout(() => setSubmittedNotice(false), 3000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not post your wish right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="relative z-10 mt-8 w-full max-w-xl">
      <div className="wonderland-card rounded-3xl p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2">
          <MessageSquareHeart className="h-5 w-5 text-gold-bright" />
          <h2 className="font-display text-lg font-bold text-warm-white sm:text-xl">
            Leave a Holiday Wish for {nickname}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Reaction chips */}
          <div className="flex flex-wrap gap-2">
            {REACTION_OPTIONS.map((opt) => {
              const active = reaction === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setReaction(opt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "border-gold bg-emerald-deep/60 text-gold-bright shadow-sm"
                      : "border-gold/20 bg-midnight/70 text-warm-white/75 hover:border-gold/50"
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              required
              maxLength={40}
              value={visitorName}
              onChange={(e) => setVisitorName(e.target.value)}
              placeholder="Your name"
              className="rounded-xl border border-gold/25 bg-midnight/80 px-3.5 py-2 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none sm:col-span-1"
            />
            <input
              type="text"
              required
              maxLength={240}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a warm Christmas message..."
              className="rounded-xl border border-gold/25 bg-midnight/80 px-3.5 py-2 text-sm text-warm-white placeholder:text-warm-white/35 focus:border-gold focus:outline-none sm:col-span-2"
            />
          </div>

          {error && <p className="text-xs text-red-300">{error}</p>}
          {submittedNotice && (
            <p className="text-xs text-emerald-300">
              Your holiday wish has been hung on the tree!
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-4 py-2.5 text-xs font-bold text-midnight shadow-md shadow-gold/15 transition hover:brightness-105 disabled:opacity-60 sm:w-auto"
          >
            {submitting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Post Holiday Wish
          </button>
        </form>

        {/* Wishes Feed */}
        {wishes.length > 0 && (
          <div className="mt-5 space-y-2.5 border-t border-gold/15 pt-4">
            {wishes.slice(0, 8).map((wish) => {
              const badge =
                REACTION_OPTIONS.find((r) => r.id === wish.reaction) ??
                REACTION_OPTIONS[1];
              return (
                <div
                  key={wish.id}
                  className="rounded-2xl border border-gold/15 bg-midnight/65 p-3.5 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold-bright">
                      <Heart className="h-3 w-3 fill-current" />
                      {wish.visitor_name}
                    </span>
                    <span className="rounded-full bg-emerald-deep/50 px-2.5 py-0.5 text-[10px] font-semibold text-warm-white/85">
                      {badge.emoji} {badge.label}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-warm-white/85 sm:text-sm">
                    {wish.message}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
