# ✨ GiftGlow — Magical Christmas Gifting Web App

**GiftGlow** is a mobile-first, interactive Christmas gifting web application styled as a *Premium Magical Christmas Wonderland* (Emerald Green, Midnight Navy, Gold, and Warm White).

Create your own glowing Christmas tree, upload your GCash QR code with a custom festive border, and share your unique link with friends and family. Visitors tap a glowing gift box under your tree to unwrap your nickname, scannable GCash QR code, and a warm Christmas message.

---

## 🎄 Features

### Core Experience
- **Interactive Glowing Christmas Tree:** Layered pine tree with twinkling fairy lights, a golden star topper, and clickable gift boxes powered by Framer Motion.
- **Scannable GCash QR Reveal:** Displays the owner's nickname, uploaded GCash QR code inside a high-contrast pure-white quiet zone, and a selectable festive border (*Golden Wreath*, *Emerald Ribbon*, *Starlight Gold*, *Frosted Holly*).
- **Randomized & Custom Christmas Messages:** Pulls from a curated holiday message pool plus up to 8 custom messages written by the tree owner.
- **Live Demo Tree:** Try the full experience immediately at `/demo` with no account required.

### Engagement & Atmosphere
- **Ambient Snowfall & Holiday Chimes:** Lightweight GPU-accelerated snowfall (respecting `prefers-reduced-motion`) and synthesized Web Audio API holiday chimes with a mute toggle.
- **Saveable Framed QR Card:** Visitors can download a framed PNG of the GCash QR code to upload directly in GCash.
- **Visitor Wishes & Reactions:** Festive guestbook (`🎁 Sent a Gift!`, `🎄 Merry Christmas!`, `✨ God Bless!`, `❤️ Warm Hugs!`) with spam cooldown protection.
- **Dynamic Social Previews:** Custom Open Graph preview cards (`/t/[slug]/opengraph-image`) for sharing on Messenger, Facebook, and X.

### Owner Dashboard & Analytics
- **Tree Builder (`/dashboard`):** Set nickname, custom `/t/[slug]` link, upload GCash QR code, preview borders live, and manage custom Christmas messages.
- **Analytics Overview:** Track tree views, gifts unwrapped, and wishes received via safe Supabase RPCs.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router), React 19, TypeScript
- **Styling & Animation:** Tailwind CSS v4, Framer Motion, Lucide React
- **Backend & Storage:** Supabase (Auth, PostgreSQL, Storage, Row-Level Security)
- **Deployment:** Cloudflare / Vercel

---

## 🚀 Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

3. **Run Supabase SQL migrations:**
   Execute these files in order inside your Supabase SQL Editor:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_engagement_wishes.sql`
   - `supabase/migrations/003_phase3_analytics_and_messages.sql`

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) (or [http://localhost:3000/demo](http://localhost:3000/demo)).

---

## 📜 Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build for production
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type checking
- `npm run lint` — Run ESLint
