-- GiftGlow Phase 4: Collaborative Trees, Multi-Payment, Customization & Tutorial State
-- Run this in your Supabase SQL Editor after 003_phase3_analytics_and_messages.sql

-- 1. User profiles (tracks first-time interactive tutorial completion)
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  tutorial_completed boolean not null default false,
  tutorial_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_user_profiles_updated_at on public.user_profiles;
create trigger set_user_profiles_updated_at
  before update on public.user_profiles
  for each row
  execute function public.handle_updated_at();

alter table public.user_profiles enable row level security;

create policy "Users can view their own profile"
  on public.user_profiles for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert their own profile"
  on public.user_profiles for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update their own profile"
  on public.user_profiles for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 2. Extend trees table for multi-payment, customization, and collaboration
alter table public.trees
  add column if not exists greeting text not null default 'Merry Christmas! Click any glowing gift box below to unwrap a holiday surprise.',
  add column if not exists payment_platform text not null default 'gcash',
  add column if not exists invite_token text unique default encode(gen_random_bytes(12), 'hex'),
  add column if not exists require_approval boolean not null default false,
  add column if not exists is_public boolean not null default true,
  add column if not exists tree_config jsonb not null default '{}'::jsonb,
  add column if not exists owner_gift_style jsonb not null default '{}'::jsonb;

-- Backfill invite_token for any existing rows
update public.trees
set invite_token = encode(gen_random_bytes(12), 'hex')
where invite_token is null;

create index if not exists idx_trees_invite_token on public.trees (invite_token);

-- 3. Collaborative tree contributors table
create table if not exists public.tree_contributors (
  id uuid primary key default gen_random_uuid(),
  tree_id uuid not null references public.trees(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 50),
  payment_platform text not null default 'gcash',
  qr_image_url text not null,
  qr_border_style text not null default 'golden-wreath'
    check (qr_border_style in ('golden-wreath', 'emerald-ribbon', 'starlight-gold', 'frosted-holly')),
  gift_style jsonb not null default '{}'::jsonb,
  status text not null default 'approved'
    check (status in ('approved', 'pending', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tree_contributors_unique_member unique (tree_id, user_id)
);

create index if not exists idx_tree_contributors_tree_status
  on public.tree_contributors (tree_id, status);

drop trigger if exists set_tree_contributors_updated_at on public.tree_contributors;
create trigger set_tree_contributors_updated_at
  before update on public.tree_contributors
  for each row
  execute function public.handle_updated_at();

-- 4. Server-side limit enforcement (max 20 active contributors per tree)
create or replace function public.enforce_tree_contributor_limit()
returns trigger as $$
declare
  active_count integer;
  max_contributors constant integer := 20;
begin
  if new.status in ('approved', 'pending') then
    select count(*) into active_count
    from public.tree_contributors
    where tree_id = new.tree_id
      and status in ('approved', 'pending')
      and id <> coalesce(new.id, '00000000-0000-0000-0000-000000000000'::uuid);

    if active_count >= max_contributors then
      raise exception 'This Christmas tree has reached the maximum limit of % contributors.', max_contributors
        using errcode = 'P0001';
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists check_tree_contributor_limit on public.tree_contributors;
create trigger check_tree_contributor_limit
  before insert or update on public.tree_contributors
  for each row
  execute function public.enforce_tree_contributor_limit();

-- 5. Row Level Security for tree_contributors
alter table public.tree_contributors enable row level security;

-- Public can view approved contributors on public trees
create policy "Public can view approved contributors"
  on public.tree_contributors for select
  using (
    status = 'approved'
    and exists (
      select 1 from public.trees
      where public.trees.id = tree_contributors.tree_id
        and public.trees.is_public = true
    )
  );

-- Tree owners can view all contributors on their tree
create policy "Owners can view all contributors on their tree"
  on public.tree_contributors for select
  to authenticated
  using (
    exists (
      select 1 from public.trees
      where public.trees.id = tree_contributors.tree_id
        and public.trees.user_id = auth.uid()
    )
  );

-- Contributors can view their own contribution
create policy "Contributors can view their own contribution"
  on public.tree_contributors for select
  to authenticated
  using (auth.uid() = user_id);

-- Authenticated users can join a tree as a contributor (1 per tree via unique constraint)
create policy "Authenticated users can add their own contribution"
  on public.tree_contributors for insert
  to authenticated
  with check (auth.uid() = user_id);

-- Contributors can update ONLY their own contribution details
create policy "Contributors can update their own contribution"
  on public.tree_contributors for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Tree owners can approve/remove contributors on their tree
create policy "Owners can manage contributors on their tree"
  on public.tree_contributors for update
  to authenticated
  using (
    exists (
      select 1 from public.trees
      where public.trees.id = tree_contributors.tree_id
        and public.trees.user_id = auth.uid()
    )
  );

-- Contributors can leave a tree; owners can remove a contributor
create policy "Contributors can delete their own contribution"
  on public.tree_contributors for delete
  to authenticated
  using (auth.uid() = user_id);

create policy "Owners can delete contributors on their tree"
  on public.tree_contributors for delete
  to authenticated
  using (
    exists (
      select 1 from public.trees
      where public.trees.id = tree_contributors.tree_id
        and public.trees.user_id = auth.uid()
    )
  );

-- 6. Safe RPC for owner to regenerate invite token
create or replace function public.regenerate_tree_invite_token(target_tree_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  new_token text;
begin
  new_token := encode(gen_random_bytes(12), 'hex');
  update public.trees
  set invite_token = new_token
  where id = target_tree_id
    and user_id = auth.uid();

  if not found then
    raise exception 'Not authorized to regenerate invite token for this tree.';
  end if;

  return new_token;
end;
$$;

grant execute on function public.regenerate_tree_invite_token(uuid) to authenticated;
