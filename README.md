# Personal Portfolio Website

A warm-minimal personal portfolio built with **React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Motion, and Zod**, prepared for **Supabase PostgreSQL**, **Supabase Storage**, and **Vercel** deployment.

## Local Development

```bash
npm install
npm run dev        # Start local Vite dev server
npm run typecheck  # Run TypeScript checks (app + node configs)
npm test           # Run service, validation, and error-handling unit tests
npm run build      # Build production bundle
node scripts/verify-schema.mjs  # Statically verify SQL migrations, RLS & Storage rules
```

Copy `.env.example` to `.env.local` and supply **public** client variables only:

- `VITE_SUPABASE_URL` — your Supabase project URL (`https://<project-ref>.supabase.co`)
- `VITE_SUPABASE_ANON_KEY` — your Supabase **anon / publishable** key
- `VITE_CONTACT_ENDPOINT` — optional HTTPS endpoint if not submitting via Supabase

> **Security:** Never place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or private API secrets in any `VITE_*` variable. Vite bundles all `VITE_*` variables directly into browser JavaScript.

---

## Database Architecture (Phase 3 — Supabase PostgreSQL)

Version-controlled SQL migrations live in [`supabase/migrations/`](./supabase/migrations):

1. [`20261229000001_initial_schema.sql`](./supabase/migrations/20261229000001_initial_schema.sql) — tables, constraints, triggers, and indexes.
2. [`20261229000002_rls_policies.sql`](./supabase/migrations/20261229000002_rls_policies.sql) — RLS activation, least-privilege SQL grants, and access policies.
3. [`20261229000003_storage_buckets.sql`](./supabase/migrations/20261229000003_storage_buckets.sql) — Storage buckets and object policies.

### Entity Relationship Diagram

```mermaid
erDiagram
  profiles {
    uuid id PK
    text name
    text title
    text bio
    text story
    text profile_image
    text email
    text resume_url
    jsonb social_links
    text[] interests
    text[] development_journey
    text[] objectives
    boolean is_primary
    timestamptz created_at
    timestamptz updated_at
  }

  projects {
    uuid id PK
    text slug UK
    text title
    text category
    text description
    text[] technologies
    text image_url
    text image_alt
    text github_url
    text live_url
    boolean featured
    integer display_order
    timestamptz created_at
    timestamptz updated_at
  }

  skills {
    uuid id PK
    text name
    text category
    integer display_order
    timestamptz created_at
    timestamptz updated_at
  }

  education {
    uuid id PK
    text institution
    text degree
    text field
    date start_date
    date end_date
    text description
    text[] achievements
    integer display_order
    timestamptz created_at
    timestamptz updated_at
  }

  experience {
    uuid id PK
    text organization
    text role
    date start_date
    date end_date
    text description
    text[] responsibilities
    text[] achievements
    integer display_order
    timestamptz created_at
    timestamptz updated_at
  }

  experience_certifications {
    uuid id PK
    uuid experience_id FK
    text title
    text url
    integer display_order
    timestamptz created_at
  }

  messages {
    uuid id PK
    text sender_name
    text email
    text subject
    text message
    timestamptz created_at
  }

  site_admins {
    uuid user_id PK
    timestamptz created_at
  }

  experience ||--o{ experience_certifications : "has"
```

### Table Purposes & Design Decisions

| Table | Purpose | Key Constraints & Indexes |
|---|---|---|
| `site_admins` | Allowlist of Supabase Auth user UUIDs permitted to manage content and read private messages | PK `user_id` referencing `auth.users(id) ON DELETE CASCADE` |
| `profiles` | Single active owner profile (name, title, bio, story, media URLs, social links, interests, journey, goals) | Partial unique index ensuring one `is_primary = true` row; `social_links` must be a JSON array; URL/email checks |
| `projects` | Portfolio projects with slug, category, tech stack, images, repo/live URLs, featured flag, ordering | Unique URL-safe `slug`; `https://` URL checks; composite index `(featured desc, display_order asc)` |
| `skills` | Individual skills grouped by category | Unique `(category, name)`; index `(category, display_order asc)` |
| `education` | Academic history timeline | Nullable dates for single-year/ongoing entries; `end_date >= start_date` check |
| `experience` | Roles, internships, or independent project records | `end_date >= start_date` check; ordered by `(display_order asc, start_date desc)` |
| `experience_certifications` | Normalized child table for certifications/hackathons linked to an experience entry | FK `experience_id` with `ON DELETE CASCADE`; unique `(experience_id, title)` |
| `messages` | Private contact form submissions | CHECK constraints mirror Zod `CONTACT_FIELD_LIMITS` exactly (`sender_name` 2–80, `email` ≤254 valid format, `subject` 3–120, `message` 20–2000) |

All public content tables include `updated_at` maintained by `public.set_updated_at()`.

---

## Row Level Security (RLS)

RLS is enabled on **every** table in `public`, paired with explicit `REVOKE`/`GRANT` statements so privileges and policies enforce least privilege together:

| Table | Public (`anon`) | Authenticated non-admin | Admin (`public.is_admin()`) | Why |
|---|---|---|---|---|
| `site_admins` | Denied | Denied | SQL Editor / `service_role` only | Prevents API users from viewing or elevating admin access |
| `profiles`, `projects`, `skills`, `education`, `experience`, `experience_certifications` | `SELECT` only | `SELECT` only | `SELECT`, `INSERT`, `UPDATE`, `DELETE` | Public portfolio content must be readable by visitors while preventing tampering by arbitrary users |
| `messages` | `INSERT` (validated only) | `INSERT` (validated only) | `SELECT`, `DELETE` (no `UPDATE`) | Visitors can submit contact notes without exposing anyone else's messages; submissions remain immutable |

> **Important for Phase 4:** Because `anon` has no `SELECT` policy on `messages`, inserting via `@supabase/supabase-js` must **not** chain `.select()`. For production spam protection and rate limiting, place a Supabase Edge Function (with CAPTCHA/Turnstile and rate limits) in front of `messages`.

---

## Supabase Storage Buckets

Configured in [`20261229000003_storage_buckets.sql`](./supabase/migrations/20261229000003_storage_buckets.sql):

| Bucket | Access | Max File Size | Allowed MIME Types | Write/Delete Access |
|---|---|---|---|---|
| `profile-images` | Public read | 2 MB | `image/jpeg`, `image/png`, `image/webp`, `image/avif` | Admin only (`public.is_admin()`) |
| `project-images` | Public read | 3 MB | `image/jpeg`, `image/png`, `image/webp`, `image/avif` | Admin only (`public.is_admin()`) |
| `resume` | Public read | 5 MB | `application/pdf` | Admin only (`public.is_admin()`) |

All buckets are public-read because visitors view the portrait, project images, and résumé PDF directly on the site. No unrestricted uploads, overwrites, or deletions are permitted.

---

## How to Configure Supabase & Apply Migrations

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Apply migrations (choose one):**
   - **Supabase SQL Editor (no CLI required):** Run the three files in `supabase/migrations/` in exact timestamp order (`000001`, then `000002`, then `000003`).
   - **Supabase CLI:**
     ```bash
     supabase login
     supabase link --project-ref <your-project-ref>
     supabase db push
     ```
3. **Create your admin Auth account:** Go to **Authentication → Users → Add user** in the Supabase dashboard and copy your user UUID.
4. **Add initial data safely:** Review [`supabase/seed.sql`](./supabase/seed.sql), replace placeholders with your verified information (including inserting your UUID into `public.site_admins`), and run the uncommented statements in the SQL Editor.
5. **Upload media:** Upload your compressed portrait (`<150 KB` WebP/JPEG recommended), project screenshots, and `resume.pdf` into the corresponding buckets (`profile-images`, `project-images`, `resume`), then save their public URLs into `profiles` and `projects`.
6. **Configure local env:** Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` (never commit `.env.local`).
7. **Verify live RLS policies in Supabase SQL Editor:**
   - As `anon`, confirm `SELECT` works on `public.projects` and fails/returns empty on `public.messages`.
   - As `anon`, confirm valid `INSERT` succeeds on `public.messages` and short/invalid `INSERT` fails.
   - As `anon`, confirm `INSERT`/`UPDATE`/`DELETE` fail on `public.projects`, `public.profiles`, and `storage.objects`.
