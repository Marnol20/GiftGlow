import Link from "next/link";
import { Gift, QrCode, ShieldCheck, Sparkles, TreePine } from "lucide-react";
import { Snowfall } from "@/components/Snowfall";

const FEATURES = [
  {
    icon: TreePine,
    title: "Interactive Glowing Tree",
    description:
      "A magical emerald-and-gold Christmas tree with clickable gift boxes designed for mobile and desktop.",
  },
  {
    icon: QrCode,
    title: "Framed Scannable GCash QR",
    description:
      "Upload your GCash QR code and pair it with a festive border, engineered with a crisp white quiet zone for instant scanning.",
  },
  {
    icon: Gift,
    title: "Randomized Holiday Messages",
    description:
      "Every unwrapped gift reveals your nickname, QR code, and a warm randomized Christmas message.",
  },
  {
    icon: ShieldCheck,
    title: "Private & Secure by Design",
    description:
      "Backed by Supabase Row-Level Security so only you can edit your tree while friends unwrap gifts with no login required.",
  },
];

export default function HomePage() {
  return (
    <main className="relative flex min-h-dvh flex-col justify-between px-4 py-6 sm:px-6 sm:py-10">
      <Snowfall />
      {/* Decorative ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 mx-auto h-96 max-w-3xl rounded-full bg-emerald-glow/15 blur-3xl"
      />

      {/* Header */}
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight"
        >
          <Sparkles className="h-5 w-5 text-gold-bright" />
          <span className="gold-text-gradient">GiftGlow</span>
        </Link>

        <nav className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href="/demo"
            className="rounded-full border border-gold/30 bg-midnight-light/70 px-4 py-1.5 text-xs font-semibold text-warm-white transition hover:border-gold/70 hover:text-gold-bright sm:text-sm"
          >
            Demo Tree
          </Link>
          <Link
            href="/dashboard"
            className="rounded-full bg-gradient-to-r from-gold to-gold-bright px-4 py-1.5 text-xs font-bold text-midnight shadow-md shadow-gold/20 transition hover:brightness-105 sm:text-sm"
          >
            Create Tree
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="mx-auto my-12 flex w-full max-w-3xl flex-col items-center text-center sm:my-16">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-gold/35 bg-emerald-deep/45 px-4 py-1.5 text-xs font-semibold tracking-wider text-gold-bright uppercase">
          <Sparkles className="h-3.5 w-3.5" />
          Magical Christmas Gifting
        </div>

        <h1 className="font-display text-4xl leading-tight font-bold tracking-tight text-warm-white sm:text-6xl">
          Share Your{" "}
          <span className="gold-text-gradient">Glowing Christmas Tree</span>
        </h1>

        <p className="mt-5 max-w-xl text-base leading-relaxed text-warm-white/75 sm:text-lg">
          Create your own interactive Christmas wonderland in minutes. Friends
          and family tap a glowing gift box to reveal your nickname, custom-framed
          GCash QR code, and a festive holiday message.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-gold to-gold-bright px-7 py-3.5 text-sm font-bold text-midnight shadow-lg shadow-gold/25 transition hover:brightness-105 sm:w-auto sm:text-base"
          >
            <Gift className="h-4 w-4" />
            Create Your GiftGlow Tree
          </Link>
          <Link
            href="/demo"
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-gold/40 bg-midnight-light/80 px-7 py-3.5 text-sm font-semibold text-warm-white transition hover:border-gold hover:text-gold-bright sm:w-auto sm:text-base"
          >
            <TreePine className="h-4 w-4 text-emerald-400" />
            Explore Demo Tree
          </Link>
        </div>

        {/* Feature Grid */}
        <div className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="wonderland-card rounded-2xl p-5 transition hover:border-gold/50"
              >
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-deep/60 text-gold-bright ring-1 ring-gold/30">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-lg font-semibold text-warm-white">
                  {feature.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-warm-white/70">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto w-full max-w-5xl text-center text-xs text-warm-white/50">
        GiftGlow • Crafted with Emerald, Midnight Navy, Gold &amp; Warm White
      </footer>
    </main>
  );
}
