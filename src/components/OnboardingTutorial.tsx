"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Gift,
  Palette,
  QrCode,
  Share2,
  Sparkles,
  TreePine,
  UserPlus,
  Wallet,
  X,
} from "lucide-react";

interface TutorialStep {
  title: string;
  description: string;
  tip: string;
  badge: string;
  icon: typeof Sparkles;
}

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: "Welcome to GiftGlow",
    description:
      "GiftGlow lets you create an interactive glowing Christmas tree where friends and family unwrap gift boxes to reveal your payment QR code and a warm holiday message.",
    tip: "Visitors never need an account to view your tree or scan your QR code.",
    badge: "Step 1 of 9",
    icon: Sparkles,
  },
  {
    title: "Enter Your Nickname",
    description:
      "Choose the friendly name you want displayed at the top of your Christmas tree and inside every unwrapped gift card (for example, 'Ate Mia' or 'The Reyes Family').",
    tip: "Your nickname also helps auto-generate your custom shareable link.",
    badge: "Step 2 of 9",
    icon: TreePine,
  },
  {
    title: "Upload Your Payment QR Code",
    description:
      "Upload a clear PNG, JPG, or WEBP screenshot of your payment QR code (up to 3 MB). GiftGlow always places it inside a crisp pure-white quiet zone for instant scanning.",
    tip: "GiftGlow only displays your QR code—it never asks for passwords, OTPs, or MPINs.",
    badge: "Step 3 of 9",
    icon: QrCode,
  },
  {
    title: "Select Your Payment Platform",
    description:
      "Pick your preferred wallet or bank—GCash, Maya, GoTyme, SeaBank, QRPh / Bank QR, PayPal QR, or Other QR Wallet. Your platform badge is shown right beside your QR code.",
    tip: "You can switch platforms or replace your QR image anytime from your dashboard.",
    badge: "Step 4 of 9",
    icon: Wallet,
  },
  {
    title: "Customize Your QR Border",
    description:
      "Frame your QR code with a festive border—Golden Wreath, Emerald Ribbon, Starlight Gold, or Frosted Holly—while keeping the scanner area clean and readable.",
    tip: "Preview your framed QR live before saving.",
    badge: "Step 5 of 9",
    icon: Sparkles,
  },
  {
    title: "Decorate Your Christmas Tree",
    description:
      "Pick from 8 preset holiday themes or fine-tune tree colors, fairy lights, ornaments, star toppers, snowfall, and backgrounds. Click 'Randomize Decorations' for instant inspiration!",
    tip: "Use Undo and Redo to compare looks, then click Save Changes when you love it.",
    badge: "Step 6 of 9",
    icon: Palette,
  },
  {
    title: "Customize Gift Boxes",
    description:
      "Style your gift box with custom wrapping colors, ribbon colors, bow styles, patterns, and glow effects—or hit 'Shuffle Gift' to try fresh combinations without touching your QR code.",
    tip: "Each contributor on your tree can also customize their own gift box.",
    badge: "Step 7 of 9",
    icon: Gift,
  },
  {
    title: "Invite Contributors (Up to 20)",
    description:
      "Share your unique Invite Link so family, friends, or teammates can add their own nickname, payment QR code, and gift box to the same Christmas tree.",
    tip: "You can enable approval mode or remove contributors anytime from your dashboard.",
    badge: "Step 8 of 9",
    icon: UserPlus,
  },
  {
    title: "Generate & Share Your Tree Link",
    description:
      "Once saved, copy your unique /t/your-slug link and share it on Messenger, Facebook, Viber, or X. Friends will see a festive preview card and can start unwrapping gifts immediately!",
    tip: "You can replay this tutorial anytime from the 'Tutorial' button in your dashboard.",
    badge: "Step 9 of 9",
    icon: Share2,
  },
];

interface OnboardingTutorialProps {
  isOpen: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export function OnboardingTutorial({
  isOpen,
  onComplete,
  onSkip,
}: OnboardingTutorialProps) {
  const [stepIndex, setStepIndex] = useState(0);

  const step = TUTORIAL_STEPS[stepIndex];
  const Icon = step.icon;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TUTORIAL_STEPS.length - 1;
  const progressPercent = ((stepIndex + 1) / TUTORIAL_STEPS.length) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tutorial-step-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="wonderland-card relative w-full max-w-lg rounded-3xl p-6 sm:p-7"
          >
            {/* Close / Skip */}
            <button
              type="button"
              onClick={onSkip}
              aria-label="Skip tutorial"
              className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full border border-gold/25 bg-midnight/80 text-warm-white/75 transition hover:border-gold hover:text-gold-bright"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Progress bar */}
            <div className="mb-5">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-gold-bright">
                <span>{step.badge}</span>
                <span>{Math.round(progressPercent)}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-midnight-light">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-glow via-gold to-gold-bright transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Visual icon badge */}
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-deep/60 text-gold-bright ring-1 ring-gold/40 shadow-[0_0_24px_rgba(212,175,55,0.2)]">
              <Icon className="h-7 w-7" />
            </div>

            <h2
              id="tutorial-step-title"
              className="font-display text-2xl font-bold text-warm-white"
            >
              {step.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-warm-white/80">
              {step.description}
            </p>

            {/* Tip callout */}
            <div className="mt-4 rounded-2xl border border-gold/25 bg-emerald-deep/25 p-3.5 text-xs leading-relaxed text-gold-bright/95">
              <strong className="font-semibold uppercase tracking-wide">
                Tip:
              </strong>{" "}
              {step.tip}
            </div>

            {/* Controls */}
            <div className="mt-6 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onSkip}
                className="text-xs font-semibold text-warm-white/55 transition hover:text-warm-white"
              >
                Skip Tutorial
              </button>

              <div className="flex items-center gap-2">
                {!isFirst && (
                  <button
                    type="button"
                    onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-gold/35 bg-midnight-light/80 px-4 py-2 text-xs font-semibold text-warm-white transition hover:border-gold"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back
                  </button>
                )}

                {!isLast ? (
                  <button
                    type="button"
                    onClick={() =>
                      setStepIndex((i) =>
                        Math.min(TUTORIAL_STEPS.length - 1, i + 1)
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-gold to-gold-bright px-5 py-2 text-xs font-bold text-midnight shadow-md shadow-gold/20 transition hover:brightness-105"
                  >
                    Next
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onComplete}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-glow to-gold-bright px-5 py-2 text-xs font-bold text-midnight shadow-md transition hover:brightness-105"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Finish &amp; Build Tree
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
