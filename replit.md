# Advanced Vitality — AI Fitness & Health Web App

## Overview

pnpm workspace monorepo. React/Vite PWA at `/app/` + Express 5 API at `/api/`. Targets HRT and GLP-1 patients.

### App Name & Branding
- App name: **Advanced Vitality**
- Logo: `artifacts/web-app/public/av-logo.png` (mix-blend-mode: multiply on white bg)
- Brand colors: bg `#F5F9F8`, primary teal `#06B6D4`, accent green `#22C55E`
- Supplement partner: **NuEthix Formulations** (nuethix.com)

### App Entry Flow
1. App loads → `AppContext` calls `GET /api/auth/me` to check existing server session
2. If no session → `/access` page (two tabs: New Patient / Returning Patient)
3. New Patient: enter access code `advancedvitality123` → 6-step onboarding → create account → `/home`
4. Returning Patient: username + password → login → `/home`
5. Session persists via `connect-pg-simple` in `session` table (30-day cookie)

### Access Page (`artifacts/web-app/src/pages/Access.tsx`)
- Two tabs: **New Patient** (access code → onboarding) / **Returning Patient** (username + password login)
- New Patient: validates access code via `POST /api/auth/validate-code`, then sets `@av/accessValidated` in localStorage to allow navigation to `/onboarding`
- Returning Patient: `POST /api/auth/login`, on success calls `loadSession(data)` to populate AppContext

### Onboarding (`artifacts/web-app/src/pages/Onboarding.tsx`)
- 6 steps: Name → Body Stats → Goal → Activity Level → Equipment → Create Account (username + password)
- Final step calls `POST /api/auth/register` with full profile + credentials
- On success: clears `@av/accessValidated`, calls `loadSession(data)`, redirects to `/home`

### Authentication Architecture
- **Session**: `express-session` + `connect-pg-simple` storing sessions in `session` table
- **Cookie**: `av.sid`, `httpOnly`, `secure` in prod, `sameSite: none` in prod / `lax` in dev, 30-day max age
- **Password hashing**: `bcrypt` (10 rounds)
- **API routes**: `POST /api/auth/validate-code`, `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `GET /api/auth/me`
- `SESSION_SECRET` env var required (set as secret)

### AppContext (`artifacts/web-app/src/context/AppContext.tsx`)
- On mount: calls `GET /api/auth/me` → populates profile, weightEntries, plans from server
- `loadSession(data)`: populates state from login/register response
- `setProfile(profile)`: PUT `/api/users/:id` to persist profile changes to DB
- `addWeightEntry` / `deleteWeightEntry`: POST/DELETE `/api/users/:id/weight-entries`
- `logout()`: POST `/api/auth/logout`, clears localStorage, resets state
- AI-generated plans (nutrition, workout, cardio, supplements) stored in localStorage (regenerated on demand)
- Progress photos stored in localStorage (base64)

### DB Schema (lib/db/src/schema/users.ts)
- `usersTable`: id, username (unique), passwordHash, name, age, sex, weightLbs, heightFt, heightIn, bodyFatPercent, goal, activityLevel, isPremium, equipment, bio, avatarUri, nutritionPlan (jsonb), cardioPlan (jsonb), activeWorkout (jsonb), supplements (jsonb), createdAt, updatedAt
- `weightEntriesTable`: id, userId, date, weightLbs, notes, createdAt
- `session` table: created manually via SQL for connect-pg-simple (sid, sess, expire)

### More Page (Logout)
- `artifacts/web-app/src/pages/More.tsx` → "Sign Out" button calls `logout()` from AppContext
- Shows `@username` below the user's display name

### NuEthix Supplement Recommendations
- AI prompt in `artifacts/api-server/src/routes/ai.ts` (`/ai/supplements`) prioritizes NuEthix products
- Fat loss: TyroBoost + Liposomal L-Carnitine always recommended as "essential"

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite + Tailwind CSS + shadcn/ui (at `/app/`)
- **API framework**: Express 5 (at `/api/`)
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: express-session + connect-pg-simple + bcrypt
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec in `lib/api-spec`)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
