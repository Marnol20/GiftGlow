-- GiftGlow Phase 1 Initial Database Schema & Storage Policies
-- Run this in your Supabase SQL Editor

-- 1. Trees table (one tree per owner in Phase 1, extensible later)
create table if not exists public.trees (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,40}$'),
  nickname text not null check (char_length(trim(nickname)) between 1 and 50),
  qr_image_url text not null,
  qr_border_style text not null default 'golden-wreath'
    check (qr_border_style in ('golden-wreath', 'emerald-ribbon', 'starlight-gold', 'frosted-holly')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint trees_user_id_unique unique (user_id)
);

-- 2. Curated Christmas messages pool
create table if not exists public.christmas_messages (
  id uuid primary key default gen_random_uuid(),
  content text not null,
  category text not null default 'warm',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. Updated_at trigger for trees
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_trees_updated_at on public.trees;
create trigger set_trees_updated_at
  before update on public.trees
  for each row
  execute function public.handle_updated_at();

-- 4. Enable Row Level Security (RLS)
alter table public.trees enable row level security;
alter table public.christmas_messages enable row level security;

-- Public can view trees (for shared /t/[slug] pages)
create policy "Public can view trees by slug"
  on public.trees for select
  using (true);

-- Authenticated users can insert their own tree
create policy "Users can create their own tree"
  on public.trees for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Authenticated users can update their own tree
create policy "Users can update their own tree"
  on public.trees for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Authenticated users can delete their own tree
create policy "Users can delete their own tree"
  on public.trees for delete
  to authenticated
  using (auth.uid() = user_id);

-- Anyone can read active Christmas messages
create policy "Public can read active Christmas messages"
  on public.christmas_messages for select
  using (is_active = true);

-- 5. Storage bucket for GCash QR codes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'qr-codes',
  'qr-codes',
  true,
  3145728, -- 3 MB
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

-- Storage RLS: Public read, authenticated owner-scoped write/update/delete
create policy "Public can view QR code images"
  on storage.objects for select
  using (bucket_id = 'qr-codes');

create policy "Users can upload their own QR code"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'qr-codes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own QR code"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'qr-codes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own QR code"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'qr-codes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- 6. Seed festive Christmas messages
insert into public.christmas_messages (content, category) values
  ('May your Christmas sparkle with moments of love, laughter, and goodwill. Thank you for being a gift in my life!', 'warm'),
  ('Wishing you a season filled with warm lights, cozy nights, and endless blessings. Merry Christmas!', 'warm'),
  ('No matter how big or small, every gift carries a piece of Christmas magic. Wishing you joy all year round!', 'magical'),
  ('May the glow of this Christmas tree bring peace, warmth, and wonderful surprises to your home.', 'magical'),
  ('Sending you golden wishes, heartfelt gratitude, and a whole lot of holiday cheer. Merry Christmas!', 'gratitude'),
  ('Here’s to twinkling lights, joyful hearts, and cherished memories. May your holidays be truly magical!', 'joyful'),
  ('May your days be merry, your heart be light, and your New Year shine bright!', 'classic'),
  ('Thank you for sharing the spirit of giving this Christmas. Wishing you abundant blessings ahead!', 'gratitude'),
  ('Underneath the Christmas lights, may you find peace, laughter, and everything that makes your heart smile.', 'warm'),
  ('A little Christmas magic goes a long way—may your season overflow with warmth and happiness!', 'magical')
on conflict do nothing;
