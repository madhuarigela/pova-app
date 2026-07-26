# Pova v2 — Phase 1+2 (Foundation + Auth)

Rebuild of `pova_backend` + `pova_frontend` on Next.js 15 / TypeScript / Supabase.
This delivers the **design system** and **complete auth system**. Cycle tracking,
Care Circle, AI assistant, and admin panel are Phase 3+ (see roadmap in prior chat).

## What's in this phase

- Design system: Tailwind tokens (`tailwind.config.ts`, `globals.css`), Button/Input/Card
  primitives, light/dark mode, glassmorphism, phase-color accent system.
- Auth: Email/password, Google OAuth, Guest Mode, Forgot/Reset Password, OTP email
  verify, Remember Me, show/hide password, password strength meter, route protection
  via middleware, session in httpOnly cookies (not localStorage).
- Postgres schema (`supabase/migrations/0001_init.sql`) with Row Level Security on
  every table, replacing the Mongo/Mongoose models.

## Setup

1. Create a Supabase project.
2. Run the migration: `npx supabase db push` (or paste `0001_init.sql` into the SQL editor).
3. Supabase Dashboard → Authentication → Providers → enable **Google** (add OAuth client ID/secret).
4. Supabase Dashboard → Authentication → Email templates → confirm OTP-style signup
   confirmation is on (Settings → Auth → "Confirm email" + use the 6-digit OTP template,
   not the magic-link template, to match the `/verify` screen).
5. Copy `.env.example` → `.env.local`, fill in your project URL + anon key.
6. `npm install && npm run dev`

## Migration from the old stack (Mongo → Supabase)

| Old (Mongo) | New (Postgres) | Notes |
|---|---|---|
| `User` model | `auth.users` + `public.profiles` | Password hashing, JWT issuing, OTP generation all now handled by Supabase Auth — deleted `middleware/auth.js`, `routes/auth.js`, `utils/` token code entirely. |
| `CycleLog` | `public.cycle_logs` | 1:1 field mapping. |
| `Prediction` | `public.predictions` | 1:1 field mapping; still computed by your existing `utils/predictions.js` logic — port that as a Postgres function or keep it as a Next.js server action in Phase 3. |
| `ChatLog` | `public.chat_logs` | 1:1 field mapping. |
| — | `public.symptom_logs` | New — didn't exist in old schema. |
| — | `public.care_circle_members` | New feature, no prior equivalent. |

**Data migration:** write a one-off script using `mongoose` (read) +
`@supabase/supabase-js` service-role client (write) to page through each
Mongo collection and insert rows. Map Mongo `_id` → keep as a `legacy_id`
column temporarily if you need to cross-reference during cutover, then drop it.

**Do not** run the old Express server and the new Next.js app against the same
users simultaneously — pick a cutover date, migrate, then decommission
`pova_backend`.

## Security decisions worth knowing

- Session tokens live in httpOnly cookies via `@supabase/ssr`, not `localStorage`
  — closes the XSS-token-theft hole in the old `AuthContext.js`.
- `is_admin()` checks `app_metadata` (server-set only), not a user-editable table
  column — prevents privilege escalation via a writable "isAdmin" field.
- Forgot-password always returns success UI regardless of whether the email
  exists, to avoid user enumeration.
- Every `profiles` column is nullable — onboarding is fully skippable per the
  privacy-first requirement.

## Still open for Phase 2 completion (flag before calling auth "done")

- Rate limiting on Supabase Auth is project-level (dashboard config), not
  per-route like the old `express-rate-limit` — verify the defaults match your
  threat model.
- Add a `usePasswordless`/magic-link toggle only if you actually want it — not
  requested, left out to avoid scope creep.
- Wire up FCM push + PWA service worker (currently only `manifest.json` stub exists).
