-- GiftGlow Phase 2: Visitor Wishes & Festive Reactions
-- Run this in your Supabase SQL Editor after 001_initial_schema.sql

create table if not exists public.tree_wishes (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees(id) on delete cascade,
  visitor_name text not null check (char_length(trim(visitor_name)) between 1 and 40),
  message text not null check (char_length(trim(message)) between 1 and 240),
  reaction text not null default 'merry-christmas'
    check (reaction in ('sent-gift', 'merry-christmas', 'blessed', 'warm-hugs')),
  created_at timestamptz not null default now()
);

create index if not exists idx_tree_wishes_tree_id_created_at
  on public.tree_wishes (tree_id, created_at desc);

alter table public.tree_wishes enable row level security;

-- Anyone can read wishes on a public tree
create policy "Public can view tree wishes"
  on public.tree_wishes for select
  using (true);

-- Visitors can post a wish without logging in
create policy "Public can post tree wishes"
  on public.tree_wishes for insert
  with check (
    char_length(trim(visitor_name)) between 1 and 40
    and char_length(trim(message)) between 1 and 240
  );

-- Tree owners can delete wishes on their own tree
create policy "Owners can delete wishes on their tree"
  on public.tree_wishes for delete
  to authenticated
  using (
    exists (
      select 1 from public.trees
      where public.trees.id = tree_wishes.tree_id
        and public.trees.user_id = auth.uid()
    )
  );
