import type { Metadata } from "next";
import Link from "next/link";
import { TreePine } from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  DEMO_CONTRIBUTORS,
  DEMO_TREE,
  FALLBACK_CHRISTMAS_MESSAGES,
} from "@/lib/constants";
import type { GiftGlowTree, TreeContributor, TreeWish } from "@/types/giftglow";
import { TreeExperience } from "@/components/TreeExperience";

interface TreePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: TreePageProps): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  let nickname = normalizedSlug === "demo" ? DEMO_TREE.nickname : normalizedSlug;

  if (normalizedSlug !== "demo") {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("trees")
        .select("nickname")
        .eq("slug", normalizedSlug)
        .maybeSingle();
      if (data?.nickname) {
        nickname = data.nickname;
      }
    }
  }

  return {
    title: `${nickname}'s Christmas Tree — GiftGlow`,
    description: `Unwrap a glowing gift box under ${nickname}'s Christmas tree to reveal a holiday message and GCash QR code.`,
    openGraph: {
      title: `${nickname}'s Christmas Tree — GiftGlow`,
      description: `Tap a glowing gift box under ${nickname}'s tree to unwrap a Christmas surprise!`,
      type: "website",
    },
  };
}

export default async function PublicTreePage({ params }: TreePageProps) {
  const { slug } = await params;
  const normalizedSlug = slug.toLowerCase();

  if (normalizedSlug === "demo") {
    return (
      <TreeExperience
        tree={DEMO_TREE}
        contributors={DEMO_CONTRIBUTORS}
        messages={FALLBACK_CHRISTMAS_MESSAGES}
        isDemo
      />
    );
  }

  const supabase = await createServerSupabaseClient();
  let tree: GiftGlowTree | null = null;
  let contributors: TreeContributor[] = [];
  let messages: string[] = FALLBACK_CHRISTMAS_MESSAGES;
  let initialWishes: TreeWish[] = [];

  if (supabase) {
    const [{ data: treeData }, { data: messageRows }] = await Promise.all([
      supabase
        .from("trees")
        .select(
          "id, slug, nickname, greeting, payment_platform, qr_image_url, qr_border_style, tree_config, owner_gift_style, custom_messages"
        )
        .eq("slug", normalizedSlug)
        .maybeSingle(),
      supabase
        .from("christmas_messages")
        .select("content")
        .eq("is_active", true),
    ]);

    if (treeData) {
      tree = treeData as GiftGlowTree;
      const [{ data: wishRows }, { data: contribRows }] = await Promise.all([
        supabase
          .from("tree_wishes")
          .select("id, tree_id, visitor_name, message, reaction, created_at")
          .eq("tree_id", tree.id)
          .order("created_at", { ascending: false })
          .limit(12),
        supabase
          .from("tree_contributors")
          .select(
            "id, tree_id, nickname, payment_platform, qr_image_url, qr_border_style, gift_style, status"
          )
          .eq("tree_id", tree.id)
          .eq("status", "approved")
          .order("created_at", { ascending: true })
          .limit(20),
      ]);

      if (wishRows) {
        initialWishes = wishRows as TreeWish[];
      }
      if (contribRows) {
        contributors = contribRows as TreeContributor[];
      }
    }

    const dbMessages =
      messageRows && messageRows.length > 0
        ? messageRows.map((row: { content: string }) => row.content)
        : FALLBACK_CHRISTMAS_MESSAGES;

    const ownerMessages = (tree?.custom_messages ?? []).filter(
      (m) => m.trim().length > 0
    );
    messages =
      ownerMessages.length > 0
        ? [...ownerMessages, ...dbMessages]
        : dbMessages;
  }

  if (!tree) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center px-4 text-center">
        <div className="wonderland-card max-w-md rounded-3xl p-8">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-deep/60 text-gold-bright ring-1 ring-gold/30">
            <TreePine className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-warm-white">
            Christmas Tree Not Found
          </h1>
          <p className="mt-2 text-sm text-warm-white/70">
            We couldn&rsquo;t find a GiftGlow tree at{" "}
            <span className="font-mono text-gold-bright">/t/{normalizedSlug}</span>.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/demo"
              className="rounded-xl border border-gold/40 px-4 py-2.5 text-sm font-semibold text-warm-white transition hover:border-gold hover:text-gold-bright"
            >
              View Demo Tree
            </Link>
            <Link
              href="/dashboard"
              className="rounded-xl bg-gradient-to-r from-gold to-gold-bright px-4 py-2.5 text-sm font-bold text-midnight"
            >
              Create Your Tree
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <TreeExperience
      tree={tree}
      contributors={contributors}
      messages={messages}
      initialWishes={initialWishes}
    />
  );
}
