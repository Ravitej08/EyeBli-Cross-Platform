# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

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

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── eyeblink/           # EyeBlink Expo mobile app
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## EyeBlink Mobile App

A cross-platform eye strain prevention app built with Expo Router.

### Features
- **Home Screen**: Large power toggle, status display, stats row
- **Blink Overlay**: Full-screen black overlay triggered on interval
- **Kid Mode**: 5 animated eye animations on the overlay
- **Floating Button**: Draggable quick-access control bubble
- **Settings Screen**: Configure interval, duration, kid mode, floating button, app monitoring

### Architecture
- `artifacts/eyeblink/context/EyeBlinkContext.tsx` — Global state and blink interval logic
- `artifacts/eyeblink/components/BlinkOverlay.tsx` — Overlay + 5 kid mode animations
- `artifacts/eyeblink/components/FloatingButton.tsx` — Draggable floating control
- `artifacts/eyeblink/components/PowerToggle.tsx` — Animated power button
- `artifacts/eyeblink/app/(tabs)/index.tsx` — Home screen
- `artifacts/eyeblink/app/(tabs)/settings.tsx` — Settings screen
- `artifacts/eyeblink/constants/colors.ts` — Dark navy/teal theme

### Defaults
- Blink interval: 5 seconds
- Overlay duration: 0.5 seconds
- Monitored apps: YouTube, Instagram, TikTok, Facebook, Snapchat, X, Threads, Reddit
- Kid Mode: Off
- Floating button: On

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`).

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec.

### `scripts` (`@workspace/scripts`)

Utility scripts package.
