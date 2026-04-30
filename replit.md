# Advanced Vitality — AI Fitness & Health App

## Overview

pnpm workspace monorepo. Mobile app: Expo (React Native) + Express 5 API. Targets HRT and GLP-1 patients.

### App Name & Branding
- App name: **Advanced Vitality** (updated in `artifacts/fitpro/app.json`)
- Logo: `artifacts/fitpro/assets/images/av-logo.jpg`
- Supplement partner: **NuEthix Formulations** (nuethix.com)

### App Entry Flow
1. App opens → checks `isAuthorized` (stored in `@fitpro/isAuthorized` in AsyncStorage)
2. If not authorized → `/access` screen (branded entry wall)
3. If authorized but not onboarded → `/onboarding`
4. If authorized and onboarded → main tabs
- Routing logic lives in `app/(tabs)/index.tsx` (useEffect on `isAuthorized`, `isOnboarded`, `isLoading`)

### Access Wall (`app/access.tsx`)
- Full branded entry screen — first thing user sees
- Two options: Enter Access Code OR Subscribe $9.99/mo
- Code `AdvancedVitality123` → `grantAccess()` + sets `isPremium: true`
- Stripe subscription → `refreshSubscription()` → `grantAccess()` if active
- After either succeeds → navigates to onboarding (or tabs if already onboarded)

### `isAuthorized` in AppContext
- Stored in `@fitpro/isAuthorized` (AsyncStorage)
- Set to `true` by: valid code entry, active Stripe sub, or existing `isPremium` profile
- `grantAccess()` function persists it to AsyncStorage

### NuEthix Supplement Recommendations
- AI prompt in `artifacts/api-server/src/routes/ai.ts` (`/ai/supplements`) prioritizes NuEthix products
- Fat loss: TyroBoost + Liposomal L-Carnitine always recommended as "essential"
- Supplement cards show "Shop NuEthix" link + brand badge for NuEthix products
- Products: TyroBoost, Liposomal L-Carnitine, GDA Max Pro, DHEA Capsules, Estro-Cort

### Cardio Screen
- Route: `/cardio` (file: `artifacts/fitpro/app/cardio.tsx`)
- AI-generated weekly cardio plan via `POST /api/ai/cardio`
- Types: Mixed, HIIT, Zone 2, LISS, Steps/NEAT
- Shows weekly schedule, HIIT protocol, step goals, weekly calorie burn
- Accessible from Workouts tab via a banner card

### Progress Photos
- Fixed: Both camera + media library permissions requested simultaneously
- Alert buttons filtered to only show available permission options

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
