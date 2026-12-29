-- Migration: 20261229000002_rls_policies.sql
-- Purpose: Enable Row Level Security (RLS) and apply least-privilege access policies.
-- Non-destructive: policies are recreated idempotently with DROP POLICY IF EXISTS.

-- ---------------------------------------------------------------------------
-- 1. Enable RLS on every public table
-- ---------------------------------------------------------------------------
alter table public.site_admins enable row level security;
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.skills enable row level security;
alter table public.education enable row level security;
alter table public.experience enable row level security;
alter table public.experience_certifications enable row level security;
alter table public.messages enable row level security;

-- ---------------------------------------------------------------------------
-- 2. Tighten SQL table privileges to match least-privilege RLS
-- ---------------------------------------------------------------------------
revoke all on table public.site_admins from anon, authenticated;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant insert, update, delete on table public.profiles to authenticated;

revoke all on table public.projects from anon, authenticated;
grant select on table public.projects to anon, authenticated;
grant insert, update, delete on table public.projects to authenticated;

revoke all on table public.skills from anon, authenticated;
grant select on table public.skills to anon, authenticated;
grant insert, update, delete on table public.skills to authenticated;

revoke all on table public.education from anon, authenticated;
grant select on table public.education to anon, authenticated;
grant insert, update, delete on table public.education to authenticated;

revoke all on table public.experience from anon, authenticated;
grant select on table public.experience to anon, authenticated;
grant insert, update, delete on table public.experience to authenticated;

revoke all on table public.experience_certifications from anon, authenticated;
grant select on table public.experience_certifications to anon, authenticated;
grant insert, update, delete on table public.experience_certifications to authenticated;

-- Visitors may only INSERT into messages; admins may SELECT and DELETE.
-- No UPDATE grant exists so submitted contact records stay immutable.
revoke all on table public.messages from anon, authenticated;
grant insert on table public.messages to anon, authenticated;
grant select, delete on table public.messages to authenticated;

-- ---------------------------------------------------------------------------
-- 3. Public portfolio content policies
--    SELECT: open to public visitors (anon + authenticated)
--    INSERT / UPDATE / DELETE: restricted strictly to public.is_admin()
-- ---------------------------------------------------------------------------

-- profiles
drop policy if exists profiles_public_read on public.profiles;
create policy profiles_public_read
  on public.profiles for select
  to anon, authenticated
  using (true);

drop policy if exists profiles_admin_insert on public.profiles;
create policy profiles_admin_insert
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists profiles_admin_update on public.profiles;
create policy profiles_admin_update
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists profiles_admin_delete on public.profiles;
create policy profiles_admin_delete
  on public.profiles for delete
  to authenticated
  using (public.is_admin());

-- projects
drop policy if exists projects_public_read on public.projects;
create policy projects_public_read
  on public.projects for select
  to anon, authenticated
  using (true);

drop policy if exists projects_admin_insert on public.projects;
create policy projects_admin_insert
  on public.projects for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists projects_admin_update on public.projects;
create policy projects_admin_update
  on public.projects for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists projects_admin_delete on public.projects;
create policy projects_admin_delete
  on public.projects for delete
  to authenticated
  using (public.is_admin());

-- skills
drop policy if exists skills_public_read on public.skills;
create policy skills_public_read
  on public.skills for select
  to anon, authenticated
  using (true);

drop policy if exists skills_admin_insert on public.skills;
create policy skills_admin_insert
  on public.skills for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists skills_admin_update on public.skills;
create policy skills_admin_update
  on public.skills for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists skills_admin_delete on public.skills;
create policy skills_admin_delete
  on public.skills for delete
  to authenticated
  using (public.is_admin());

-- education
drop policy if exists education_public_read on public.education;
create policy education_public_read
  on public.education for select
  to anon, authenticated
  using (true);

drop policy if exists education_admin_insert on public.education;
create policy education_admin_insert
  on public.education for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists education_admin_update on public.education;
create policy education_admin_update
  on public.education for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists education_admin_delete on public.education;
create policy education_admin_delete
  on public.education for delete
  to authenticated
  using (public.is_admin());

-- experience
drop policy if exists experience_public_read on public.experience;
create policy experience_public_read
  on public.experience for select
  to anon, authenticated
  using (true);

drop policy if exists experience_admin_insert on public.experience;
create policy experience_admin_insert
  on public.experience for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists experience_admin_update on public.experience;
create policy experience_admin_update
  on public.experience for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists experience_admin_delete on public.experience;
create policy experience_admin_delete
  on public.experience for delete
  to authenticated
  using (public.is_admin());

-- experience_certifications
drop policy if exists experience_certifications_public_read on public.experience_certifications;
create policy experience_certifications_public_read
  on public.experience_certifications for select
  to anon, authenticated
  using (true);

drop policy if exists experience_certifications_admin_insert on public.experience_certifications;
create policy experience_certifications_admin_insert
  on public.experience_certifications for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists experience_certifications_admin_update on public.experience_certifications;
create policy experience_certifications_admin_update
  on public.experience_certifications for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists experience_certifications_admin_delete on public.experience_certifications;
create policy experience_certifications_admin_delete
  on public.experience_certifications for delete
  to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------------
-- 4. Private contact messages policies
--    INSERT: allowed for visitors only when all validation rules pass.
--            (Pair with a Supabase Edge Function + CAPTCHA/rate-limit in production.)
--    SELECT / DELETE: strictly admin-only. Public visitors cannot read messages.
--    UPDATE: intentionally disallowed to preserve submission integrity.
-- ---------------------------------------------------------------------------
drop policy if exists messages_validated_insert on public.messages;
create policy messages_validated_insert
  on public.messages for insert
  to anon, authenticated
  with check (
    char_length(btrim(sender_name)) between 2 and 80
    and char_length(btrim(email)) <= 254
    and btrim(email) ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    and char_length(btrim(subject)) between 3 and 120
    and char_length(btrim(message)) between 20 and 2000
  );

drop policy if exists messages_admin_read on public.messages;
create policy messages_admin_read
  on public.messages for select
  to authenticated
  using (public.is_admin());

drop policy if exists messages_admin_delete on public.messages;
create policy messages_admin_delete
  on public.messages for delete
  to authenticated
  using (public.is_admin());

-- site_admins intentionally has NO policies for anon or authenticated.
-- Only the Supabase SQL Editor / service_role can manage admin membership.
