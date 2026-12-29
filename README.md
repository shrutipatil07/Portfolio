# Personal Portfolio Website

A warm-minimal, responsive personal portfolio built as a full-stack project with **React, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Motion, Zod, and Supabase (PostgreSQL + Storage)**, ready for **Vercel** deployment.

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router 7
- **UI & Motion:** Lucide React, Motion (`LazyMotion` + `prefers-reduced-motion`)
- **Validation & Safety:** Zod 4 (client + mirrored PostgreSQL CHECK constraints), centralized `AppError` handling
- **Backend / Database:** Supabase PostgreSQL, Row Level Security (RLS), Supabase Storage, optional Edge Function (`supabase/functions/submit-contact`)
- **Hosting & CI:** Git, GitHub, Vercel (`vercel.json` with SPA rewrites and security headers)

## Architecture

```text
Pages & Sections (lazy-loaded routes)
        ↓
Domain Hooks (useProfile, useProjects, useFeaturedProjects, useSkills,
              useEducation, useExperience, useContact)
        ↓
Async & Validation Layer (useAsyncData + AbortController, validateContactInput / Zod)
        ↓
Services (profile, projects, skills, education, experience, contact)
        ↓
Supabase Client & Mappers (src/lib/supabase/client.ts, mappers.ts, src/types/database.ts)
        ↓
Supabase PostgreSQL & Storage (protected by RLS & bucket MIME/size limits)
```

## Features

- Warm-minimal design system (ivory `#F7F4EE`, beige `#EAE3D8`, charcoal `#302F2B`, taupe `#817B71`, muted brown `#A18B73`)
- Responsive desktop, tablet, and mobile navigation with active states, keyboard `Escape` support, and skip-to-content link
- Sections: Home (hero, portrait/bio, featured projects, skills overview, contact CTA), About, Skills, Projects, Education, Experience & Certifications, Resume (desktop iframe + mobile fallback), Contact, and 404 Not Found
- Loading, error (with retry), and empty states across every database-backed section
- Validated contact form with honeypot spam guard, repeat-submit cooldown, and explicit confirmation (no fake success)
- Route-level `React.lazy` code splitting and vendor chunk separation

## Local Development

```bash
npm install
npm run dev                  # Start dev server
npm run typecheck            # TypeScript checks (app + node)
npm test                     # Automated unit & service tests
node scripts/verify-schema.mjs # Static SQL, RLS & Storage verifier
npm run build                # Production build -> dist/
npm run preview              # Preview production build locally
```

## Environment Setup

Copy `.env.example` to `.env.local` and set **public** variables only:

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
# Optional: set after deploying supabase/functions/submit-contact
VITE_CONTACT_ENDPOINT=
```

> **Security warning:** Never place `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or private secrets in any `VITE_*` variable. Vite bundles all `VITE_*` variables into client-side JavaScript. `.env`, `.env.*`, and `*.local` are ignored by `.gitignore`.

## Database & Storage Setup (Supabase)

Version-controlled SQL migrations live in [`supabase/migrations/`](./supabase/migrations):

1. [`20261229000001_initial_schema.sql`](./supabase/migrations/20261229000001_initial_schema.sql) — `site_admins`, `is_admin()`, `set_updated_at()`, `profiles`, `projects`, `skills`, `education`, `experience`, `experience_certifications`, `messages`.
2. [`20261229000002_rls_policies.sql`](./supabase/migrations/20261229000002_rls_policies.sql) — enables RLS on all 8 tables, revokes unnecessary grants, allows public `SELECT` on portfolio tables, admin-only writes via `public.is_admin()`, and validated `INSERT`-only on `messages` (private `SELECT`/`DELETE` admin-only; no `UPDATE`).
3. [`20261229000003_storage_buckets.sql`](./supabase/migrations/20261229000003_storage_buckets.sql) — configures public-read / admin-write buckets:
   - `profile-images` (2 MB, JPEG/PNG/WebP/AVIF)
   - `project-images` (3 MB, JPEG/PNG/WebP/AVIF)
   - `resume` (5 MB, PDF)

### Applying Migrations & Initial Data

1. Create a Supabase project and run the 3 migration files in exact timestamp order in **SQL Editor** (or via `supabase link` + `supabase db push`).
2. Create your owner user in **Authentication → Users**, copy the UUID, and insert it into `public.site_admins` via the SQL Editor.
3. Uncomment and replace placeholders in [`supabase/seed.sql`](./supabase/seed.sql) with your verified personal data (no fake data is inserted automatically).
4. Upload your optimized portrait (`<150 KB` WebP/JPEG recommended), project screenshots, and `resume.pdf` into the 3 Storage buckets and save their URLs/paths in `profiles` and `projects`.
5. *(Optional)* Deploy the rate-limited contact Edge Function:
   ```bash
   supabase functions deploy submit-contact
   supabase secrets set ALLOWED_ORIGIN=https://<your-vercel-domain>
   ```
   Then set `VITE_CONTACT_ENDPOINT` to the deployed function URL.

## Deployment (Vercel)

[`vercel.json`](./vercel.json) is preconfigured with `buildCommand: "npm run build"`, `outputDirectory: "dist"`, SPA route rewrites, immutable `/assets/*` caching, and security headers (`X-Content-Type-Options`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`).

1. Push this repository to GitHub (confirm `.env.local` is not tracked).
2. Import the repository in [Vercel](https://vercel.com).
3. Add environment variables in Vercel Project Settings (**Production** & **Preview**):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_CONTACT_ENDPOINT` *(optional)*
4. Deploy and verify every route (including direct refresh on `/projects`, `/about`, `/resume`), images, PDF preview, contact submission, browser console, and mobile viewport.
5. In Supabase **Authentication → URL Configuration**, add your production Vercel domain to Site URL / Redirect URLs.

## Known Limitations

- **Live credentials pending:** `.env.local` is not yet populated in this workspace, so live Supabase reads/writes, Storage URL fetches, and Vercel deployment require your Supabase & Vercel accounts.
- **Unoptimized original portrait:** `public/images/profile/shruti-patil.jpg` is 5.87 MB (3174×3808 px) and should be resized/compressed (`<150 KB` WebP/JPEG) before uploading to Storage.
- **ESLint not installed:** `eslint.config.js` is currently empty; ESLint setup can be added once TS 7 plugin compatibility is verified.
- **Empty scaffolding stubs retained:** Unused 0-byte placeholders (`components.json`, `public/favicon.ico`, `src/lib/utils.ts`, empty `src/assets/*` folders) were left untouched pending cleanup approval.
- **Edge Function rate limiter:** In-memory rate limiting in `submit-contact` resets per cold start; use Upstash Redis / Cloudflare Turnstile for high-traffic production sites.
