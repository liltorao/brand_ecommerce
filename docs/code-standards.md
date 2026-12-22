# Code Standards

Deep-detail companion to the root [`CLAUDE.md`](../CLAUDE.md). `CLAUDE.md` holds the short always-loaded contract; this file holds the concrete patterns, code examples, and rationale. When a rule here and in `CLAUDE.md` conflict, `CLAUDE.md` wins (and fix the drift).

**Living document** — update alongside `CLAUDE.md` when conventions change.

## Table of contents
1. [Repository layout](#1-repository-layout)
2. [Backend standards (Medusa 2.16)](#2-backend-standards-medusa-216)
3. [Storefront standards (Next 15 / React 19)](#3-storefront-standards-next-15--react-19)
4. [TypeScript conventions](#4-typescript-conventions)
5. [Formatting & linting](#5-formatting--linting)
6. [Naming & file organization](#6-naming--file-organization)
7. [Testing](#7-testing)
8. [SEO & performance checklist](#8-seo--performance-checklist)
9. [Security checklist](#9-security-checklist)
10. [Commits & PRs](#10-commits--prs)

---

## 1. Repository layout

```
medusa-app/
├── apps/
│   ├── backend/            # Medusa 2.16 — API, modules, workflows, admin
│   │   └── src/
│   │       ├── api/{store,admin}/.../route.ts   # HTTP routes (+ middlewares.ts)
│   │       ├── modules/<name>/                  # data models + service (CRUD)
│   │       ├── workflows/<name>.ts              # business logic (+ steps/)
│   │       ├── links/<name>.ts                  # cross-module links
│   │       ├── subscribers/                     # event handlers
│   │       ├── jobs/                            # scheduled jobs
│   │       └── admin/                           # admin dashboard customizations
│   ├── storefront/         # Next.js 15 App Router
│   │   └── src/
│   │       ├── app/[countryCode]/(main|checkout)/...   # routes
│   │       ├── lib/data/*                       # server data functions (SDK reads)
│   │       ├── lib/util/*                        # helpers (money.ts, ...)
│   │       └── modules/<feature>/{components,templates}/  # UI by feature
│   └── mcp-server/
├── plans/                  # ck:plan output (roadmaps)
├── docs/                   # this file + architecture, standards
├── CLAUDE.md               # always-loaded agent contract
└── turbo.json
```

**Rule of thumb:** put code next to its neighbors. New product UI → `apps/storefront/src/modules/products/...`. New backend feature → a module + workflow + route, not a fat route.

---

## 2. Backend standards (Medusa 2.16)

> Load skill `medusa-dev:building-with-medusa` before writing backend code. Confirm exact method signatures via the **MedusaDocs MCP** when unsure.

### 2.1 The non-negotiable flow

```
Module (data + CRUD)  →  Workflow (logic + rollback)  →  API Route (HTTP + validation)  →  SDK (frontend)
```

Never bypass a layer. A route that calls a module service directly, or mutates without a workflow, is a defect.

### 2.2 Module + data model

- Module folder: `src/modules/<name>/`. **Module name is camelCase** (`wishlist`, `productReview`) — dashes break at runtime.
- Keep the service **CRUD-only**. No business rules here.
- **Never** add `.linkable()` to a model — it is added automatically.

```ts
// src/modules/wishlist/models/wishlist.ts
import { model } from "@medusajs/framework/utils"

export const Wishlist = model.define("wishlist", {
  id: model.id().primaryKey(),
  customer_id: model.text(),
  items: model.hasMany(() => WishlistItem),
})

// src/modules/wishlist/index.ts
import { Module } from "@medusajs/framework/utils"
import WishlistService from "./service"

export const WISHLIST_MODULE = "wishlist"   // camelCase key
export default Module(WISHLIST_MODULE, { service: WishlistService })
```

After defining/changing models → generate + run migrations via skills `medusa-dev:db-generate` then `medusa-dev:db-migrate`. Never hand-write migration files.

### 2.3 Workflow + step

Composition function is a **plain `function`** — no `async`, no arrow, no `if`/ternary, no inline date/var math.

```ts
// src/workflows/steps/create-wishlist-item.ts
import { createStep, StepResponse } from "@medusajs/framework/workflows-sdk"

export const createWishlistItemStep = createStep(
  "create-wishlist-item",
  async (input: { customerId: string; productId: string }, { container }) => {
    const service = container.resolve("wishlist")
    const item = await service.createWishlistItems(input)   // CRUD from module
    return new StepResponse(item, item.id)                  // 2nd arg = rollback input
  },
  async (id: string, { container }) => {
    if (!id) return
    await container.resolve("wishlist").deleteWishlistItems(id)  // compensation
  }
)

// src/workflows/add-wishlist-item.ts
import { createWorkflow, WorkflowResponse, transform, when } from "@medusajs/framework/workflows-sdk"
import { createWishlistItemStep } from "./steps/create-wishlist-item"

export const addWishlistItemWorkflow = createWorkflow(
  "add-wishlist-item",
  function (input: { customerId: string; productId: string }) {   // no async/arrow
    const item = createWishlistItemStep(input)
    return new WorkflowResponse(item)
  }
)
```

- Branching → `when(...).then(...)`. Deriving values → `transform(...)`. Never plain `if`/assignment in the composition body.
- Put **ownership/permission and business validation inside steps**, not the route.
- Multiple calls of the same step → `.config({ name: "unique" })`.

### 2.4 Module link

Modules stay isolated; connect them with links, not foreign keys.

```ts
// src/links/wishlist-item-product.ts
import { defineLink } from "@medusajs/framework/utils"
import WishlistModule from "../modules/wishlist"
import ProductModule from "@medusajs/medusa/product"

export default defineLink(
  WishlistModule.linkable.wishlistItem,
  ProductModule.linkable.product
)
```

Run migrations after adding a link.

### 2.5 API route + validation

- One file per route: `src/api/{store,admin}/.../route.ts`. Export `GET`/`POST`/`DELETE` only.
- Validation lives in `middlewares.ts`; export the zod **schema and inferred type**.
- Route body: resolve input → run workflow → respond. No business logic.

```ts
// src/api/store/customers/me/wishlist/middlewares.ts
import { z } from "zod"
export const PostWishlistItemSchema = z.object({ product_id: z.string() })
export type PostWishlistItemInput = z.infer<typeof PostWishlistItemSchema>

// src/api/store/customers/me/wishlist/items/route.ts
import { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { addWishlistItemWorkflow } from "../../../../../workflows/add-wishlist-item"
import { PostWishlistItemInput } from "../middlewares"

export const POST = async (
  req: AuthenticatedMedusaRequest<PostWishlistItemInput>,  // typed body
  res: MedusaResponse
) => {
  const { result } = await addWishlistItemWorkflow(req.scope).run({
    input: { customerId: req.auth_context.actor_id, productId: req.validatedBody.product_id },
  })
  res.status(200).json({ item: result })   // 200, not 201; only GET/POST/DELETE
}
```

- Protected route → `AuthenticatedMedusaRequest`; trust the `authenticate` middleware (don't re-check `auth_context` manually beyond reading the id).
- Don't set explicit `fields` when using `req.queryConfig`.

### 2.6 Querying data

```ts
// Retrieve across modules — dot notation, NO cross-module filtering:
const { data } = await query.graph({
  entity: "wishlist",
  fields: ["id", "items.product.*"],
  filters: { customer_id: customerId },   // OK: same-module field
})

// Filter BY a linked-module field → use the Index Module:
const { data } = await query.index({
  entity: "product",
  fields: ["id", "title"],
  filters: { "variants.options.value": "M" },   // linked/nested filter
})
```

- **Never** JS `.filter()` over linked data — push the filter to the DB (`query.index()` or query that entity directly).
- Single-module paginated list → `listAndCount`.

### 2.7 Prices & errors

- **Prices are stored as-is.** `49.99` is `49.99`, not `4999`. Never `*100`/`/100`.
- Throw typed errors:

```ts
import { MedusaError } from "@medusajs/framework/utils"
throw new MedusaError(MedusaError.Types.NOT_FOUND, "Wishlist item not found")
```

### 2.8 Backend checklist

- [ ] Mutation goes through a workflow
- [ ] Only GET/POST/DELETE
- [ ] Module name camelCase, no `.linkable()` on models
- [ ] Validation/ownership in workflow steps, zod schema+type exported
- [ ] `query.graph()` for reads, `query.index()` for cross-module filters
- [ ] No price `*100`/`/100`
- [ ] `npm run build` passes (from `apps/backend`)

---

## 3. Storefront standards (Next 15 / React 19)

> Load skill `medusa-dev:building-storefronts` before writing fetch/SDK code.

### 3.1 SDK — always; `fetch()` — never

```ts
// ✅ built-in endpoint → SDK method
const { products } = await sdk.store.product.list({ limit: 12 })

// ✅ custom route → sdk.client.fetch, PLAIN object body
await sdk.client.fetch("/store/customers/me/wishlist/items", {
  method: "POST",
  body: { product_id: "prod_123" },   // no JSON.stringify, no Content-Type
})

// ❌ raw fetch — missing x-publishable-api-key / auth headers → errors
await fetch("/store/products")                       // WRONG
await sdk.client.fetch("/x", { body: JSON.stringify(o) })  // WRONG: double-serialize
```

Locate where `sdk` is instantiated in the project before importing; don't hardcode a new client.

### 3.2 Server reads via `lib/data/*`

Reads belong in server data functions (RSC-friendly), mirroring the existing `lib/data/{products,categories,...}.ts`.

```ts
// lib/data/wishlist.ts
import { sdk } from "@lib/config"
import "server-only"

export const listWishlist = async () =>
  sdk.client.fetch<{ items: WishlistItem[] }>("/store/customers/me/wishlist", { method: "GET" })
```

### 3.3 Mutations via React Query

```ts
const qc = useQueryClient()
const { mutate, isPending } = useMutation({
  mutationFn: (productId: string) =>
    sdk.client.fetch("/store/customers/me/wishlist/items", { method: "POST", body: { product_id: productId } }),
  onMutate: async (productId) => { /* optimistic update */ },
  onError: (_e, _v, ctx) => { /* rollback ctx */ toast.error("Không thể thêm vào yêu thích") },
  onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
})
```

- Query keys are **hierarchical**: `["wishlist"]`, `["products", handle]`.
- Always render `isLoading`/`isPending`/`isError`; disable submit buttons while `isPending`.

### 3.4 Prices & VND

- **Display prices as-is — never `/100`.** Reuse `lib/util/money.ts`.

```ts
new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(amount)
// 349000 → "349.000 ₫"
```

### 3.5 RSC, client boundaries, URL state

- Default to Server Components. Add `"use client"` only for interactivity (state, effects, event handlers).
- **Filters/sort/pagination live in URL search params** — server reads them, refetches, and the link is shareable/SSR-indexable. Don't hold filter state only in client memory.
- Keep client components small; pass server-fetched data down as props.

### 3.6 Component structure

- Group by feature under `src/modules/<feature>/`: `components/` (leaf UI) + `templates/` (page-level composition).
- Reuse shared leaves from `modules/common/components`. One product card, used by listing / related / wishlist / recently-viewed (DRY).
- Import via aliases `@lib/*`, `@modules/*`.

### 3.8 Design tokens — Puzzles design system (AUTHORITATIVE)

Source of truth: `apps/storefront/tailwind.config.js` (palette, radius, fonts) + `src/styles/globals.css` (primitives) + `app/layout.tsx` (font loading). The look is an editorial one: bone background, near-black type, square corners, uppercase tracked labels, serif display headings, black footer. The earlier `design_handoff_routine_ecommerce/` handoff described the previous warm/rounded look and is no longer the style reference (it is not in the repo). **Use these tokens — do not reintroduce ad-hoc `slate-*` / `blue-*`:**

- `ink` (`#111111`) — primary text, **primary CTA (black)**, footer, announcement bar.
- `paper` (`#f5f5f3`, page background), `paper-warm` (`#ebebe8`, cart/checkout/account bg), `surface` / `paper-deep` (`#e3e3df`, chips/inputs/image placeholders/editorial panels).
- `line` (`#d6d6d1`) — hairlines/borders; `line-strong` (`#b9b9b3`) — input borders. `muted` (`#66665f`) — secondary text. `faint` (`#a3a39c`) — placeholder/empty stars/chevrons.
- `accent` (`#9c1c2b`, alias `brand`) — sale badge, sale price, the "Ưu đãi" nav entry, stars. One accent only.
- **Fonts:** `font-display` = Playfair Display (headings, PUZZLES wordmark — always `font-normal`, usually uppercase; never bold); `font-sans` = Inter (body/UI). Both loaded with the `vietnamese` subset via `next/font` in `app/layout.tsx` — any replacement face must ship Vietnamese diacritics.
- **Shape: square corners everywhere.** The whole radius scale resolves to `0` in `tailwind.config.js` (`rounded`, `rounded-md`, `rounded-lg`, the Medusa UI preset names…); only `rounded-full` / `rounded-circle` stay round, for genuinely circular things (dots, avatars, radio marks). Do not add `rounded-[Npx]`.
- Product image `aspect-[2/3]`, CTA height 52px, uppercase UI text at 12–13px with `tracking-[0.1em]`–`[0.14em]`.
- Reusable primitives in `globals.css`: `.btn-primary` (ink), `.btn-outline`, `.btn-underline` (underlined text CTA for image banners), `.section-label` (centred, widely tracked section heading), `.badge-sale` (accent), `.badge-new` (ink).
- Use real Medusa data + region price helper — never hardcode `"349.000đ"`.

### 3.7 Storefront checklist

- [ ] SDK used (no raw `fetch`), plain-object bodies (no `JSON.stringify`)
- [ ] Reads in `lib/data/*` (server); mutations via React Query with invalidation
- [ ] No price `/100`; VND via `vi-VN`
- [ ] Server Component by default; `"use client"` only where needed
- [ ] Filter/sort state in URL search params
- [ ] `npm run lint` (storefront) passes — **no semicolons**

---

## 4. TypeScript conventions

- **No `any`.** Use generated Medusa types (`@medusajs/types`) and zod-inferred types. Prefer `unknown` + narrowing over `any` when a type is genuinely dynamic.
- Backend: `strictNullChecks` on (Node16 module). Storefront: full `strict`. **Do not weaken** either tsconfig.
- Type API route bodies with the exported zod inferred type via `MedusaRequest<T>` / `AuthenticatedMedusaRequest<T>`.
- Export shared types near where they're defined; avoid a global dumping-ground types file unless a type is truly cross-cutting (`src/types`).
- No non-null `!` to silence the compiler unless the invariant is proven and commented.

---

## 5. Formatting & linting

**Formatting differs per app — follow the app's config, never fight the linter.**

| App | Semicolons | Formatter | Linter |
|-----|-----------|-----------|--------|
| `apps/storefront` | **No** (`.prettierrc.json` `semi:false`) | Prettier | `next lint` (`eslint-config-next`) |
| `apps/backend` | **Yes** (matches existing `src/api/**`) | — | `medusa lint` (`@medusajs/eslint-plugin`) |

- Run the app's `lint` before finishing a change; fix, don't disable, warnings.
- 2-space indent, double quotes (matches existing code). Let Prettier decide wrapping in the storefront.
- Don't add `eslint-disable` without a one-line reason comment.

---

## 6. Naming & file organization

- Files & directories: **kebab-case** for `.ts`/`.tsx` (`product-card.tsx`, `add-wishlist-item.ts`).
- React components: `PascalCase` export; one component per file where practical.
- Functions/vars: `camelCase`. Constants/module keys: `UPPER_SNAKE` for exported module keys (`WISHLIST_MODULE`).
- Backend module names (the string key): `camelCase`, never dashes.
- No plan IDs, phase numbers, or audit labels in code, test names, or migration names — describe the behavior/invariant directly.
- Split a file only when it reduces real complexity or matches an existing boundary (YAGNI/KISS).

---

## 7. Testing

- Backend (Jest, from `apps/backend`):
  - `npm run test:unit` — pure logic.
  - `npm run test:integration:modules` — module/service against a test DB.
  - `npm run test:integration:http` — API routes end-to-end.
- Run the **narrowest** relevant test first, then broaden to lint/build when shared contracts changed.
- Test real behavior. Do not weaken or delete a failing test to go green — fix the cause.
- After backend changes, **always run `build`** to catch type/workflow-composition errors the linter misses.

---

## 8. SEO & performance checklist

Fashion storefront cares about discovery and Core Web Vitals (see plan Phase 6).

- Every indexable page exports `generateMetadata` (title, description, `openGraph`, `alternates.canonical`, `alternates.languages` for hreflang).
- JSON-LD via a reusable component: `Product` + `Offer` (price VND, availability from real stock) + `BreadcrumbList` on PDP; `Organization`/`WebSite` in layout. Validate with Google Rich Results Test.
- Images: `next/image` with correct `sizes`, `priority` for the LCP image, fixed aspect-ratio to avoid CLS.
- Use ISR (`revalidate`) for product/category pages; keep `next-sitemap` (`siteUrl`, product/category paths, robots) current.
- Target (mobile Lighthouse): SEO ≥ 95, Performance ≥ 85, CLS ~0.

---

## 9. Security checklist

- Never commit secrets — `.env*`, tokens, DB creds, keys stay gitignored. Redact before pasting into issues/PRs.
- Validate all external input with zod at the route boundary; validate ownership in workflow steps.
- Trust the `authenticate` middleware for identity; use `AuthenticatedMedusaRequest` on protected routes.
- Don't leak internal errors to clients — throw typed `MedusaError`; log details server-side.
- Storefront: never expose admin API keys; only the publishable key (handled by the SDK).

---

## 10. Commits & PRs

- **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`. Scope optional (`feat(storefront): ...`).
- No AI attribution / co-author trailers. Keep commits focused and reviewable.
- Branch off `main`; commit/push only when the user asks.
- Preserve public contracts unless the change intentionally updates them and scope was accepted.

---

_Last updated: 2026-07-02. Keep in sync with `CLAUDE.md`._
