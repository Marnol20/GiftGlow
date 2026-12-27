import type { Metadata } from "next";
import Link from "next/link";
import { TreePine } from "lucide-react";
import {
  getDB,
  mapContributorRow,
  mapTreeRow,
  type DbContributorRow,
  type DbTreeRow,
} from "@/lib/cloudflare/db";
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

  return {
    title: `${nickname}'s Christmas Tree — GiftGlow`,
    description: `Unwrap a glowing gift box under ${nickname}'s Christmas tree to reveal a holiday message and payment QR code.`,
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

  const db = await getDB();
  let tree: GiftGlowTree | null = null;
  let contributors: TreeContributor[] = [];
  let messages: string[] = FALLBACK_CHRISTMAS_MESSAGES;
  let initialWishes: TreeWish[] = [];

  if (db) {
    const [treeRow, messageRes] = await Promise.all([
      db
        .prepare("SELECT * FROM trees WHERE slug = ? AND is_public = 1")
        .bind(normalizedSlug)
        .first<DbTreeRow>(),
      db
        .prepare("SELECT content FROM christmas_messages WHERE is_active = 1")
        .all<{ content: string }>(),
    ]);

    if (treeRow) {
      tree = mapTreeRow(treeRow);
      const [wishRes, contribRes] = await Promise.all([
        db
          .prepare(
            "SELECT id, tree_id, visitor_name, message, reaction, created_at FROM tree_wishes WHERE tree_id = ? ORDER BY created_at DESC LIMIT 12"
          )
          .bind(tree.id)
          .all<TreeWish>(),
        db
          .prepare(
            "SELECT * FROM tree_contributors WHERE tree_id = ? AND status = 'approved' ORDER BY created_at ASC LIMIT 20"
          )
          .bind(tree.id)
          .all<DbContributorRow>(),
      ]);

      initialWishes = wishRes.results ?? [];
      contributors = (contribRes.results ?? []).map(mapContributorRow);
    }

    const dbMessages =
      messageRes.results && messageRes.results.length > 0
        ? messageRes.results.map((r) => r.content)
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
