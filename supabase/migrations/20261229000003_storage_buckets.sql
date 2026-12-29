-- Migration: 20261229000003_storage_buckets.sql
-- Purpose: Create public-read / admin-write Supabase Storage buckets and object policies.
-- Non-destructive: uses ON CONFLICT DO UPDATE for idempotent bucket configuration.

-- ---------------------------------------------------------------------------
-- 1. Buckets
--    All three buckets are intentionally public-read because visitors view
--    the portrait, project screenshots, and resume directly on the site.
--    Writes, updates, and deletions remain strictly admin-only.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'profile-images',
    'profile-images',
    true,
    2097152, -- 2 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'project-images',
    'project-images',
    true,
    3145728, -- 3 MB
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'resume',
    'resume',
    true,
    5242880, -- 5 MB
    array['application/pdf']
  )
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- 2. Storage object RLS policies
--    (storage.objects has RLS enabled by default in Supabase.)
-- ---------------------------------------------------------------------------
drop policy if exists portfolio_media_public_read on storage.objects;
create policy portfolio_media_public_read
  on storage.objects for select
  to anon, authenticated
  using (bucket_id in ('profile-images', 'project-images', 'resume'));

drop policy if exists portfolio_media_admin_insert on storage.objects;
create policy portfolio_media_admin_insert
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id in ('profile-images', 'project-images', 'resume')
    and public.is_admin()
  );

drop policy if exists portfolio_media_admin_update on storage.objects;
create policy portfolio_media_admin_update
  on storage.objects for update
  to authenticated
  using (
    bucket_id in ('profile-images', 'project-images', 'resume')
    and public.is_admin()
  )
  with check (
    bucket_id in ('profile-images', 'project-images', 'resume')
    and public.is_admin()
  );

drop policy if exists portfolio_media_admin_delete on storage.objects;
create policy portfolio_media_admin_delete
  on storage.objects for delete
  to authenticated
  using (
    bucket_id in ('profile-images', 'project-images', 'resume')
    and public.is_admin()
  );
