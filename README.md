# ✨ GiftGlow — Collaborative Magical Christmas Gifting Platform

**GiftGlow** is a production-ready, mobile-first collaborative Christmas gifting web application styled as a *Premium Magical Christmas Wonderland* (Emerald Green, Midnight Navy, Gold, and Warm White).

Individuals, families, and teams can create an interactive glowing Christmas tree, invite up to **20 contributors**, upload payment QR codes from their preferred digital wallets, customize tree decorations and gift boxes, and share one magical link with loved ones.

---

## 1. Project Overview

### Purpose
GiftGlow makes digital holiday gifting (*aguinaldo / pamasko*) joyful, personal, and effortless. Instead of sending plain QR screenshots in group chats, you share a glowing interactive Christmas tree where every gift box unwraps a contributor's nickname, payment platform, custom-framed scannable QR code, and a randomized Christmas message.

### Main Features
- **Production & Demo Modes:** Full Supabase-backed production experience alongside a zero-login interactive Demo Mode (`/demo`) with sample contributors and a live customization sandbox.
- **9-Step Interactive Onboarding Tutorial:** Guides first-time users through tree setup, QR uploads, payment platforms, decorations, gift styling, inviting contributors, and sharing links.
- **Collaborative Multi-Contributor Trees:** Invite up to **20 contributors** via a unique `/invite/[token]` link. Owners can require approval, approve/remove contributors, or reset invite links.
- **Multiple Payment Platforms:** Supports **GCash, Maya, GoTyme Bank, SeaBank, QRPh / Bank QR, PayPal QR**, and **Other QR Wallets**. Displays the platform badge beside every QR code.
- **Advanced Tree Customization:** 8 preset holiday themes (*Classic Christmas, Winter Wonderland, Golden Christmas, Candy Cane Christmas, Midnight Christmas, Cozy Christmas, Magical Emerald, Snowy Night*), custom colors, lights, ornaments, star toppers, snowfall, backgrounds, **Randomize Decorations**, and **Undo / Redo**.
- **Advanced Gift Box Customization:** Custom wrap colors, ribbon colors, bow styles, patterns, glow effects, and **Shuffle Gifts** (preserving contributor and QR data).
- **Engagement & Sharing:** Ambient snowfall, Web Audio holiday chimes (with mute toggle), saveable framed PNG QR cards, visitor wishes & reactions, owner analytics, and dynamic Open Graph social preview cards.

### Technology Stack
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide React
- **Backend & Storage:** Supabase (Auth, PostgreSQL, Storage, Row-Level Security, RPCs)
- **Deployment:** Cloudflare Workers (`@opennextjs/cloudflare` + Wrangler)

---

## 2. Installation & Local Setup

### Prerequisites
- Node.js `18+` (tested on `v24.x`) and `npm`
- A free [Supabase](https://supabase.com) project (for Production Mode)
- A [Cloudflare](https://cloudflare.com) account (for Cloudflare Workers deployment)

### Repository Setup
```bash
git clone https://github.com/Marnol20/GiftGlow.git
cd GiftGlow
npm install
```

### Environment Variables
Copy `.env.example` to `.env.local` and fill in your Supabase credentials:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> **Security Note:** Never put `SUPABASE_SERVICE_ROLE_KEY` in frontend code or `NEXT_PUBLIC_*` variables.

### Supabase Database Migrations
Open your Supabase **SQL Editor** and run the migrations in order:
1. `supabase/migrations/001_initial_schema.sql` — `trees`, `christmas_messages`, `qr-codes` storage bucket & RLS.
2. `supabase/migrations/002_engagement_wishes.sql` — `tree_wishes` guestbook & reactions.
3. `supabase/migrations/003_phase3_analytics_and_messages.sql` — `view_count`, `gift_open_count`, `custom_messages`, and safe analytics RPCs.
4. `supabase/migrations/004_collaborative_trees_and_customization.sql` — `user_profiles`, `tree_contributors`, server-side 20-contributor limit trigger, customization columns, and invite token RPC.

### Local Development
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/demo](http://localhost:3000/demo)).

---

## 3. Beginner User Tutorial

1. **Create an Account:** Click **Create Tree** and sign up with your email and password at `/login`.
2. **Follow the Interactive Tutorial:** First-time users automatically see the 9-step GiftGlow guide (you can replay it anytime using the **Tutorial** button in `/dashboard`).
3. **Set Your Nickname & Link:** Enter your display nickname and customize your shareable `/t/your-slug` link.
4. **Select Payment Platform & Upload QR Code:** Choose your wallet (GCash, Maya, GoTyme, SeaBank, QRPh, PayPal, or Other) and upload a clear PNG/JPG/WEBP screenshot of your QR code (max 3 MB).
5. **Choose a QR Border:** Pick *Golden Wreath*, *Emerald Ribbon*, *Starlight Gold*, or *Frosted Holly*. Your QR stays inside a crisp pure-white quiet zone for instant scanning.
6. **Decorate Your Tree:** Pick one of the **8 preset themes**, adjust colors/lights/snowfall/backgrounds, or click **Randomize Decorations** (with **Undo** / **Redo**).
7. **Style Your Gift Box:** Choose wrap colors, ribbons, bows, patterns, and glow—or click **Shuffle Gifts**.
8. **Invite Contributors:** After saving, copy your `/invite/[token]` link from the **Contributors** card. Friends who open it can sign in, upload their own QR code, customize their gift box, preview it, and join your tree!
9. **Share Your Public Tree:** Copy your `/t/your-slug` link and send it on Messenger, Facebook, Viber, or X.

---

## 4. Demo Mode

- **Access:** Visit `/demo` (or click **Explore Demo Tree** on the homepage).
- **Available Features:** Explore a multi-contributor tree with sample contributors (GCash, Maya, GoTyme, QRPh), unwrap gifts, hear holiday chimes, test the **Save QR** card download, post sample wishes, and open the **Live Tree & Gift Customizer** sandbox.
- **Limitations:** All Demo QR codes are clearly marked **Sample QR Only**, and sandbox changes stay in your browser without modifying production data.

---

## 5. Technical Documentation

### Folder Structure
```text
├── src/
│   ├── app/
│   │   ├── page.tsx                       # Landing page
│   │   ├── demo/page.tsx                  # Interactive Demo Tree & sandbox
│   │   ├── login/page.tsx                 # Supabase Auth sign-in/sign-up
│   │   ├── dashboard/page.tsx             # Owner Tree Builder & management
│   │   ├── invite/[token]/page.tsx        # Contributor invitation join/edit flow
│   │   └── t/[slug]/
│   │       ├── page.tsx                   # Public multi-contributor tree page
│   │       └── opengraph-image.tsx        # Dynamic OG social preview image
│   ├── components/
│   │   ├── ChristmasTree.tsx              # Customizable SVG tree + gift boxes
│   │   ├── TreeExperience.tsx             # Public & demo tree orchestrator
│   │   ├── GiftRevealModal.tsx            # Unwrapped QR & message modal
│   │   ├── QrBorderFrame.tsx              # Scannable quiet-zone QR frame
│   │   ├── TreeBuilder.tsx                # Owner dashboard & contributor manager
│   │   ├── TreeCustomizerPanel.tsx        # 8 themes + decoration/gift controls
│   │   ├── ContributorJoinForm.tsx        # Contributor join/edit/leave form
│   │   ├── OnboardingTutorial.tsx         # 9-step interactive tutorial
│   │   ├── WishWall.tsx                   # Visitor wishes & reactions
│   │   └── Snowfall.tsx                   # GPU-accelerated snowfall overlay
│   ├── lib/
│   │   ├── constants.ts                   # App limits, payment platforms, themes
│   │   ├── customization.ts               # Randomizers & theme helpers
│   │   ├── qrDownload.ts                  # Framed PNG QR card generator
│   │   ├── sound.ts                       # Web Audio holiday chimes
│   │   └── supabase/                      # Client, server & config helpers
│   └── types/giftglow.ts                  # Shared TypeScript interfaces
├── supabase/migrations/                   # Ordered SQL migrations (001–004)
├── wrangler.jsonc                         # Cloudflare Workers configuration
└── open-next.config.ts                    # OpenNext Cloudflare adapter config
```

### Application Limits (Configurable in `src/lib/constants.ts`)
- **Max Contributors per Tree:** `20` (enforced in UI + PostgreSQL trigger)
- **Max Gift Boxes per Tree:** `40`
- **Max QR Codes per Contributor:** `1`
- **Max Active Contributions per User per Tree:** `1` (unique constraint on `(tree_id, user_id)`)
- **Max Custom Owner Messages:** `8`
- **Max QR Upload Size:** `3 MB` (`image/png`, `image/jpeg`, `image/webp`)

### Security & Authorization
- **QR-Only Policy:** GiftGlow displays payment QR codes only. It never processes payments or requests wallet passwords, OTPs, or MPINs.
- **Row-Level Security (RLS):** Tree owners can only modify their own tree and approve/remove contributors on it. Contributors can only edit or delete their own contribution. Public visitors can only view approved contributors on public trees.
- **Storage Isolation:** Uploaded QR codes are scoped to `{user_id}/*` in the `qr-codes` bucket.
- **HTTP Headers:** Configured with `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and `X-Frame-Options: SAMEORIGIN`.

### Deploying to Cloudflare Workers
```bash
npm run cf:deploy
```
Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under your Cloudflare Worker's **Settings → Variables and Secrets** to activate live production persistence.
