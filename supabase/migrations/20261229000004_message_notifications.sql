-- Migration: 20261229000004_message_notifications.sql
-- Purpose: Track email notification delivery separately from message storage,
--          support idempotent retries (no duplicate messages/emails), and enable
--          privacy-preserving SHA-256 IP rate limiting in the Edge Function.
-- Non-destructive: uses ADD COLUMN IF NOT EXISTS and CREATE INDEX IF NOT EXISTS.

-- ---------------------------------------------------------------------------
-- 1. Notification tracking & idempotency columns on public.messages
-- ---------------------------------------------------------------------------
alter table public.messages
  add column if not exists idempotency_key text
    check (idempotency_key is null or idempotency_key ~ '^[A-Za-z0-9_-]{8,128}$'),
  add column if not exists notification_status text not null default 'pending'
    check (notification_status in ('pending', 'sent', 'failed', 'skipped')),
  add column if not exists notification_attempts integer not null default 0
    check (notification_attempts >= 0),
  add column if not exists notification_error text
    check (notification_error is null or char_length(notification_error) <= 500),
  add column if not exists resend_email_id text
    check (resend_email_id is null or char_length(resend_email_id) <= 128),
  add column if not exists notified_at timestamptz,
  add column if not exists sender_ip_hash text
    check (sender_ip_hash is null or sender_ip_hash ~ '^[a-f0-9]{64}$');

-- Unique partial index guarantees concurrent/retried submissions with the same
-- idempotency_key never create duplicate database rows or duplicate emails.
create unique index if not exists messages_idempotency_key_idx
  on public.messages (idempotency_key)
  where idempotency_key is not null;

-- Index for investigating and retrying failed/pending notifications.
create index if not exists messages_notification_status_idx
  on public.messages (notification_status, created_at desc);

-- Index for persistent cross-instance rate limiting by hashed client IP.
create index if not exists messages_ip_hash_created_at_idx
  on public.messages (sender_ip_hash, created_at desc)
  where sender_ip_hash is not null;

-- ---------------------------------------------------------------------------
-- 2. Restrict direct browser INSERT privileges to visitor-supplied columns only
--    Prevents anon/authenticated callers from spoofing notification_status,
--    resend_email_id, notified_at, notification_attempts, or sender_ip_hash.
--    The Edge Function runs with SUPABASE_SERVICE_ROLE_KEY server-side and can
--    insert/update tracking fields safely while public visitors stay locked out.
-- ---------------------------------------------------------------------------
revoke insert on table public.messages from anon, authenticated;
grant insert (sender_name, email, subject, message) on table public.messages to anon, authenticated;

-- Note: SELECT, UPDATE, and DELETE remain revoked for anon; only public.is_admin()
-- can SELECT/DELETE via existing RLS policies in 20261229000002_rls_policies.sql.
