# CLAUDE.md — Project Instructions

Instructions for AI agents and developers working in this repo. **Living document** — update it whenever a new convention, gotcha, or decision is established (see [Maintaining this file](#maintaining-this-file)).

> Precedence: user's explicit request > this file > model defaults. Keep it concise and high-signal; link out for depth instead of pasting long content.
>
> 📖 **Deep detail with code examples (correct vs wrong): [`docs/code-standards.md`](docs/code-standards.md).** This file is the short contract; that file is the reference.
>
> 🎨 **UI design source (AUTHORITATIVE): `design_handoff_routine_ecommerce/`** — brand **Routine** (routine.vn), 12 web screens + design tokens. Tokens/fonts summarized in `docs/code-standards.md §3.8`. Layout ← wireframe, style ← hi-fi. Build order + route mapping in the plan's `## Routine 12-screen roadmap`.

---

## 1. Project Overview

**Medusa DTC Starter** — direct-to-consumer fashion e-commerce, target market **Vietnam**. Turborepo monorepo.

| App | Path | Stack | Port |
|-----|------|-------|------|
| Backend | `apps/backend` | Medusa **2.16.0**, Node ≥20, Postgres | 9001 (`/app` = admin; set via `.env` PORT) |
| Storefront | `apps/storefront` | Next.js **15.5.18** (App Router, RSC), React 19, Tailwind, `@medusajs/ui` | 8001 (`next dev -p 8001`) |
| MCP server | `apps/mcp-server` | — | — |

- Package manager: **npm** (`npm@10.8.2`). Do not introduce pnpm/yarn lockfiles.
- Active roadmap: `plans/260702-2156-modern-fashion-storefront-mvp/` (fashion MVP: mega-menu, faceted filter, PDP size guide, wishlist, VN localization, SEO).

---

## 2. Commands

Run from repo root unless noted.

```bash
# Dev (both apps)          # single app
npm run dev                npm run backend:dev   |  npm run storefront:dev
npm run build              # turbo build (all)
npm run lint               # turbo lint (all)
npm run test               # turbo test (all)
npm run backend:seed       # seed demo data
```

Backend-specific (`cd apps/backend`): `npm run dev` (medusa develop) · `npm run build` · `npm run test:unit` · `npm run test:integration:http` · `npm run test:integration:modules`.

Database (use the medusa-dev skills / Medusa CLI, never hand-edit migrations):
- Generate migration for a module → skill `medusa-dev:db-generate`
- Run migrations → skill `medusa-dev:db-migrate`
- Create admin user → skill `medusa-dev:new-user`
- Seed VN fashion catalog (region VND + products + reviews, idempotent) → `npx medusa exec ./src/scripts/seed-fashion-vn.ts` (run after `db:migrate`). Admin review moderation lives at `/app/product-reviews`. Gender is modeled as product **categories** `Nam` (handle `men`) / `Nữ` (handle `women`); every product belongs to its type category **plus** one/both gender categories (`unisex` → both). Storefront NAM/NỮ nav tabs link to `/categories/men` · `/categories/women`, so keep those handles stable (English route slugs). Re-running the seed backfills gender categories onto existing products via `updateProductsWorkflow`.

**Always run the relevant `build` after backend module/workflow/route changes** to catch type errors before declaring work done.

---

## 3. Skills — load before working

These project skills carry critical rules the MCP docs don't. Load the matching one **before planning or writing code** for that surface:

| Working on | Load skill |
|-----------|-----------|
| Backend module / workflow / API route / links | `medusa-dev:building-with-medusa` |
| Storefront data fetching / SDK / React Query | `medusa-dev:building-storefronts` |
| Admin dashboard widgets / custom pages | `medusa-dev:building-admin-dashboard-customizations` |
| Internal admin-facing AI agent | `medusa-dev:creating-internal-agents` |

For specific API signatures after you know the method, use the **MedusaDocs MCP** as a secondary reference. Skills first (prescriptive), MCP second (reference).

---

## 4. Backend rules (Medusa 2.16 — CRITICAL)

Architecture flow — **never skip a layer**:

```
Module (data models + CRUD)
  → Workflow (business logic + mutations, with rollback)
    → API Route (HTTP + validation middleware)
      → Frontend (via SDK)
```

- **Mutations MUST go through a workflow.** Never call a module service directly from a route.
- **HTTP methods: only `GET`, `POST`, `DELETE`.** Never `PUT`/`PATCH`.
- **Module names are camelCase** (dashes cause runtime errors). Never add `.linkable()` to models (auto-added).
- **Business/ownership validation lives in workflow steps**, not routes. Modules stay CRUD-only.
- **Cross-module data:** `query.graph()` to retrieve; `query.index()` (Index Module) to *filter* by linked-module fields. Never JS `.filter()` on linked data.
- **Prices are stored as-is** — `49.99` is stored as `49.99`, NOT cents. **Never `* 100` on save or `/ 100` on display.**
- Workflow composition functions: plain `function` (no `async`, no arrow, no conditionals/ternaries — use `when()`/`transform()`). Multiple calls of same step need `.config({ name })`.
- **Validation:** zod (`4.2.0`). Export both schema and inferred type from middleware; type the request `MedusaRequest<T>`. Use `AuthenticatedMedusaRequest` for protected routes; trust the `authenticate` middleware.
- Don't set explicit `fields` when using `req.queryConfig`.

File organization: modules `src/modules/<name>/`, workflows `src/workflows/<name>.ts` + steps in `src/workflows/steps/`, links `src/links/<name>.ts`, routes `src/api/{store,admin}/.../route.ts`.

**Custom modules built (screens 11–12):** `wishlist` (module name camelCase `wishlist`) → `GET/POST /store/customers/me/wishlist` + `DELETE .../[productId]`; `productReview` (module name `productReview`, folder `product-review`) → `GET`(public, approved-only)`/POST`(auth) `/store/products/:id/reviews`, admin `GET /admin/product-reviews` + `POST .../:id/status`. Both store product refs as text ids (no module link); reviews moderate via `status` enum (pending→approved). After pulling, run `npx medusa db:migrate` to create `wishlist_item` + `product_review` tables.

→ Full backend examples (module, workflow+step, link, route+zod, querying): [`docs/code-standards.md` §2](docs/code-standards.md#2-backend-standards-medusa-216).

---

## 5. Storefront rules (Next 15 / React 19 — CRITICAL)

- **ALWAYS use the Medusa JS SDK. Never raw `fetch()`** — store routes need `x-publishable-api-key`, admin routes need auth headers; the SDK adds them.
  - Built-in endpoints → SDK methods (`sdk.store.product.list()`).
  - Custom routes → `sdk.client.fetch("/store/my-route")`.
- **Never `JSON.stringify()` the body** — pass a plain object; the SDK serializes. Don't set `Content-Type` manually.
- **Prices display as-is — never `/ 100`.** Format VND with `vi-VN` locale (see `lib/util/money.ts`).
- **Images: `next/image` optimization is ON** (`next.config.js` — AVIF/WebP, responsive `sizes`, 7-day cache). Cut the hero LCP image ~95% (659KB→35KB). Requires a runtime that runs the optimizer (`next start` Node server / Vercel) — do **not** re-add `unoptimized: true` or switch to `output: export` without providing another image CDN. Always pass a real `sizes` prop on `fill` images.
- Locate where the SDK is instantiated before using it; don't hardcode import paths.
- Data mutations: React Query `useMutation` + invalidate hierarchical query keys in `onSuccess`; handle `isLoading`/`isPending`/`isError`; optimistic updates with rollback in `onError`.
- Prefer **RSC + server data functions** (`lib/data/*`) for reads; keep client components lean. Filters/state should live in URL search params (SSR-friendly, shareable).
- Path aliases: `@lib/*`, `@modules/*`. Reuse existing modules under `src/modules/*` before creating new ones.
- **Mobile web PWA (mobile-only):** installable + offline app-shell via hand-written `public/sw.js` (network-first navigations, SWR for static, `/offline` fallback — never caches Medusa API) registered by `service-worker-register` **prod-only + `matchMedia("(max-width:1023px)")`** (no SW / no install prompt on desktop); `app/manifest.ts` → `/manifest.webmanifest`; icons in `public/icons/`. Mobile chrome (`layout/components/{bottom-nav,mobile-app-bar}`, `.sticky-bottom-bar`, `.*-safe`) is **mobile-only (`small:hidden`, `<1024px`)** — keep desktop layouts intact. Global Nav stays the persistent header; don't add per-screen app bars on tab destinations.
- **SEO structured data (JSON-LD):** builders in `lib/util/structured-data.ts` (`productJsonLd`/`breadcrumbJsonLd`/`organizationJsonLd`/`websiteJsonLd`, brand `Routine`), rendered via `modules/common/components/json-ld` (escapes `<`). PDP emits Product+Offer+AggregateRating (rating from the `productReview` module) + BreadcrumbList; home emits Organization+WebSite (SearchAction); category/collection emit BreadcrumbList. Absolute URLs use `getBaseURL()` (`NEXT_PUBLIC_BASE_URL`) — keep that env in sync with the storefront port.

→ Full storefront examples (SDK, data functions, React Query, RSC/URL state): [`docs/code-standards.md` §3](docs/code-standards.md#3-storefront-standards-next-15--react-19).

---

## 6. Coding conventions

- **TypeScript everywhere.** Backend tsconfig uses `strictNullChecks` (not full strict); storefront is `strict: true`. Do not weaken these.
- **Formatting differs per app — follow each app's config, do not fight the linter:**
  - Storefront: Prettier `semi: false` → **no semicolons**.
  - Backend: **use semicolons** (matches existing `src/api/**` code).
  - Run the app's `lint` before finishing.
- **File naming:** kebab-case for `.ts/.tsx` files and directories (matches storefront `modules/*`). Follow existing neighbors.
- YAGNI › KISS › DRY. Extend existing patterns/modules before inventing abstractions. Keep changes scoped to the request.
- Write descriptive comments for non-obvious logic. Do not put plan IDs / phase numbers / audit labels in code, tests, or commit messages — explain the behavior directly.
- Real implementations only — no mock data or stubs to pass a check.

---

## 7. Git & safety

- Conventional Commits, no AI attribution/co-author lines. Keep commits focused.
- Branch off `main`; commit/push only when the user asks.
- **Never commit secrets** — `.env*`, tokens, DB credentials, keys. They stay gitignored.
- Preserve public contracts unless the change intentionally updates them and the user accepted that scope.

---

## 8. Vietnam-market decisions (current, provisional)

From plan validation (see plan `## Validation Log`):
- **Payment:** COD for MVP via Medusa's default **manual** provider (`pp_system_default`, labeled "COD - Thanh toán khi nhận hàng" in `lib/constants.tsx`) — **verified end-to-end** (cart→checkout→order). VietQR/SePay/Momo/ZaloPay later (need merchant account; UI already shows disabled "SẮP RA MẮT" options). Stripe is NOT configured in the backend despite `@stripe/*` npm deps.
- **i18n:** UI strings are **hardcoded Vietnamese** (no framework). `next-intl` is deferred until a 2nd language is actually needed (single-language framework = YAGNI + risks conflict with the custom `[countryCode]` middleware). Vietnamize remaining English strings incrementally.
- **Currency:** VND. `convertToLocale` (`lib/util/money.ts`) is **currency-aware** — `vnd` → `vi-VN` (`199.000 ₫`), else `en-US`. Never `*100`/`/100`.
- **VN address:** province is a **dropdown** of the 34 post-2025-merger units in `lib/util/vn-provinces.ts` (6 cities + 28 provinces, Nghị quyết 202/2025/QH15); district/ward stay text (`city`/`company` fields — see the mapping note in `shipping-address`). Phone validated via `VN_PHONE_PATTERN`.

Confirm with the user before treating provisional decisions as final.

---

## Maintaining this file

This file improves over time. Add an entry when you:
- establish a new convention, folder pattern, or naming rule;
- hit a non-obvious gotcha worth warning the next agent about;
- make an architecture/tooling decision (record the *why*, briefly);
- confirm or change a provisional decision in §8.

Rules for edits: keep it concise and scannable (this loads every session — bloat costs tokens). Put durable rules here; put deep detail in `docs/` and link to it. Remove rules that become false. Prefer editing an existing section over appending duplicates.

_Last updated: 2026-07-02._
