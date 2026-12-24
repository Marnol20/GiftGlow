-- GiftGlow Phase 3: Owner Analytics & Custom Message Pools
-- Run this in your Supabase SQL Editor after 002_engagement_wishes.sql

alter table public.trees
  add column if not exists view_count integer not null default 0,
  add column if not exists gift_open_count integer not null default 0,
  add column if not exists custom_messages text[] not null default '{}';

-- Safe RPC to increment tree views without granting public UPDATE on trees
create or replace function public.increment_tree_view(tree_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trees
  set view_count = view_count + 1
  where slug = lower(tree_slug);
end;
$$;

-- Safe RPC to increment gift box opens
create or replace function public.increment_gift_open(tree_slug text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.trees
  set gift_open_count = gift_open_count + 1
  where slug = lower(tree_slug);
end;
$$;

grant execute on function public.increment_tree_view(text) to anon, authenticated;
grant execute on function public.increment_gift_open(text) to anon, authenticated;
