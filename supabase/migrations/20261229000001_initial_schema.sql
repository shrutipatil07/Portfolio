-- Migration: 20261229000001_initial_schema.sql
-- Purpose: Create core portfolio tables, constraints, triggers, and indexes.
-- Non-destructive: uses CREATE TABLE IF NOT EXISTS and CREATE INDEX IF NOT EXISTS.

-- Ensure pgcrypto is available for gen_random_uuid() (enabled by default on Supabase).
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Admin allowlist & helper functions
-- ---------------------------------------------------------------------------
-- Stores Supabase Auth user IDs permitted to manage portfolio content and read messages.
-- Populated manually via the Supabase SQL Editor (never writable from the browser).
create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER helper used by RLS policies so non-admins cannot read site_admins.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.site_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- Automatically keep updated_at current on row updates.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 1. profiles (single primary portfolio owner profile)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  title text not null check (char_length(btrim(title)) between 2 and 160),
  bio text not null check (char_length(btrim(bio)) between 10 and 2000),
  story text check (story is null or char_length(btrim(story)) <= 2000),
  profile_image text check (profile_image is null or profile_image ~ '^(https://|/)'),
  email text check (
    email is null
    or (char_length(btrim(email)) <= 254 and btrim(email) ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$')
  ),
  resume_url text check (resume_url is null or resume_url ~ '^(https://|/)'),
  social_links jsonb not null default '[]'::jsonb check (jsonb_typeof(social_links) = 'array'),
  interests text[] not null default '{}',
  development_journey text[] not null default '{}',
  objectives text[] not null default '{}',
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists profiles_single_primary_idx
  on public.profiles (is_primary)
  where is_primary = true;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. projects
-- ---------------------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(btrim(title)) between 2 and 160),
  category text not null check (char_length(btrim(category)) between 2 and 100),
  description text not null check (char_length(btrim(description)) between 10 and 2000),
  technologies text[] not null default '{}',
  image_url text check (image_url is null or image_url ~ '^(https://|/)'),
  image_alt text not null default '' check (char_length(image_alt) <= 300),
  github_url text check (github_url is null or github_url ~ '^https://'),
  live_url text check (live_url is null or live_url ~ '^https://'),
  featured boolean not null default false,
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_featured_order_idx
  on public.projects (featured desc, display_order asc);

drop trigger if exists set_projects_updated_at on public.projects;
create trigger set_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 3. skills
-- ---------------------------------------------------------------------------
create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  category text not null check (char_length(btrim(category)) between 2 and 80),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint skills_category_name_unique unique (category, name)
);

create index if not exists skills_category_order_idx
  on public.skills (category, display_order asc);

drop trigger if exists set_skills_updated_at on public.skills;
create trigger set_skills_updated_at
  before update on public.skills
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. education
-- ---------------------------------------------------------------------------
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null check (char_length(btrim(institution)) between 2 and 200),
  degree text not null check (char_length(btrim(degree)) between 2 and 160),
  field text check (field is null or char_length(btrim(field)) <= 160),
  start_date date,
  end_date date,
  description text not null check (char_length(btrim(description)) between 5 and 2000),
  achievements text[] not null default '{}',
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint education_date_range_check
    check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists education_order_idx
  on public.education (display_order asc, start_date desc nulls last);

drop trigger if exists set_education_updated_at on public.education;
create trigger set_education_updated_at
  before update on public.education
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 5. experience & normalized child table experience_certifications
-- ---------------------------------------------------------------------------
create table if not exists public.experience (
  id uuid primary key default gen_random_uuid(),
  organization text not null check (char_length(btrim(organization)) between 2 and 160),
  role text not null check (char_length(btrim(role)) between 2 and 160),
  start_date date not null,
  end_date date,
  description text not null check (char_length(btrim(description)) between 5 and 2000),
  responsibilities text[] not null default '{}',
  achievements text[] not null default '{}',
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_date_range_check
    check (end_date is null or end_date >= start_date)
);

create index if not exists experience_order_idx
  on public.experience (display_order asc, start_date desc);

drop trigger if exists set_experience_updated_at on public.experience;
create trigger set_experience_updated_at
  before update on public.experience
  for each row execute function public.set_updated_at();

create table if not exists public.experience_certifications (
  id uuid primary key default gen_random_uuid(),
  experience_id uuid not null references public.experience(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 200),
  url text not null check (url ~ '^https://'),
  display_order integer not null default 0 check (display_order >= 0),
  created_at timestamptz not null default now(),
  constraint experience_certifications_unique_title unique (experience_id, title)
);

create index if not exists experience_certifications_exp_idx
  on public.experience_certifications (experience_id, display_order asc);

-- ---------------------------------------------------------------------------
-- 6. messages (private contact submissions; mirrors Zod limits exactly)
-- ---------------------------------------------------------------------------
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(btrim(sender_name)) between 2 and 80),
  email text not null check (
    char_length(btrim(email)) <= 254
    and btrim(email) ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  subject text not null check (char_length(btrim(subject)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 20 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx
  on public.messages (created_at desc);
