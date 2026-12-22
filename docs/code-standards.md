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
8. [SEO & performance](#8-seo--performance)
9. [Security checklist](#9-security-checklist)
10. [Commits & PRs](#10-commits--prs)
11. [Conversion & merchandising](#11-conversion--merchandising)
12. [Pre-launch checklist](#12-pre-launch-checklist)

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

**Every read states its cache policy** — never rely on the framework default, which has changed between Next versions. Pick one per data function and say why in a comment:

| Data | Policy | Why |
|------|--------|-----|
| Catalog and content an operator edits (products, categories, collections, banners, reviews, store content) | `next: await getCatalogCacheOptions("<tag>")` (`lib/data/cookies.ts`) | Adds a storefront-wide tag the backend refreshes the moment an admin saves, plus `revalidate: 60` as the safety net. Indefinite `cache: "force-cache"` hid admin changes until a rebuild — do not reintroduce it. |
| Per-customer data (cart, customer, orders, wishlist) | tagged + `revalidateTag` after the mutation | Must never be shared between shoppers or go stale after an action. |
| Stock / price at the moment of purchase | read fresh in the cart/checkout step | A cached "in stock" that fails at checkout costs the sale. |

**Admin → storefront sync.** An admin save reaches shoppers immediately, not after the minute:

- Storefront: `POST /api/revalidate` (`app/api/revalidate/route.ts`) takes `{ tags }`, checks the `x-revalidate-secret` header against `REVALIDATE_SECRET`, and revalidates only the tags listed in `lib/util/shared-cache-tags.ts`.
- Backend: `src/lib/revalidate-storefront.ts` makes that call (never throws; logs a warning). `src/subscribers/storefront-revalidate.ts` fires it on core `product`, `product-variant`, `product-category` and `product-collection` events, so native admin pages are covered; custom admin routes (banners, review status, store content) call it after their workflow succeeds.
- Env: `REVALIDATE_SECRET` (same value in both apps) and backend `STOREFRONT_URL`. Without the secret nothing breaks — edits just take up to a minute.
- **A new operator-edited read needs all three:** a tag in `shared-cache-tags.ts` *and* in the backend's `StorefrontCacheTag`, `getCatalogCacheOptions` on the read, and a `revalidateStorefront([...])` call where it is written.
- Not covered (still up to a minute): stock levels and price-list changes, which emit no product event.

Fetch independent data in parallel (`Promise.all`), not in a waterfall of `await`s.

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
- **Current state of the gates (storefront):** `next lint` crashes with a tooling error, and `next.config.js` sets `eslint.ignoreDuringBuilds` and `typescript.ignoreBuildErrors`, so a build passes with type errors in it. Until those are fixed, **`npx tsc --noEmit -p .` in `apps/storefront` is the gate** — run it before calling work done. Do not add new code that only "works" because the build ignores errors.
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

## 8. SEO & performance

Speed is a sales feature here: most Vietnamese e-commerce revenue comes from phones, so judge every change on a mid-range Android over mobile data, not on a desktop.

### 8.1 Targets

Core Web Vitals "good" thresholds, measured at the 75th percentile of real visits (web.dev):

| Metric | Good | Poor |
|--------|------|------|
| LCP (largest element painted) | ≤ 2.5 s | > 4.0 s |
| INP (response to a tap) | ≤ 200 ms | > 500 ms |
| CLS (layout shift) | ≤ 0.1 | > 0.25 |

Lab floor on mobile Lighthouse: Performance ≥ 85, SEO ≥ 95. **These are targets, not measurements — no production build of this storefront has been profiled yet.** Measure only on `next build && next start` in an incognito window; the dev server compiles on demand and caches differently, so its numbers mean nothing.

### 8.2 Images (the biggest lever on a photo-led store)

- `next/image` always, with a real `sizes` that matches the rendered width. A wrong `sizes` silently ships a 1200px file into a 180px card.
- **Exactly one `priority` image per viewport** — the LCP element (hero slide 1, the first PDP photo). Everything below the fold stays lazy. Never lazy-load the LCP image.
- A component that renders a desktop and a mobile variant of the same photo must not mark both `priority`: each emits its own `<link rel="preload">`, and the hidden one is downloaded anyway. Prefer one set of elements whose layout is switched by CSS (as `products/components/image-gallery` does) over two copies.
- Carousel slides after the first are not `priority`.
- Fixed aspect-ratio box (`aspect-[2/3]`, etc.) around every image so nothing shifts when it loads.
- Source photos: portrait 1200×1800 for products, ≤ 2400px wide for banners, JPEG ~q80, under ~500 KB. The optimizer makes AVIF/WebP variants; it cannot fix an 8 MB upload.
- A replaced photo gets a **new filename** — optimized variants are cached by URL for 7 days.

### 8.3 JavaScript and interaction

- Server Component by default. Put `"use client"` on the smallest leaf that needs state or events (the `quick-add` island, not the whole product card).
- Heavy, rarely-opened UI (lightbox, size-guide modal, filter drawer) is a candidate for `next/dynamic` — load it on first open, not on page load.
- Import one function, not the library: `import isEqual from "lodash/isEqual"`, never `from "lodash"`.
- Third-party scripts (analytics, chat, pixels) go through `next/script` with `strategy="afterInteractive"` or `lazyOnload`. Each one is a cost to INP; add them deliberately.
- In an event handler, update what the shopper sees first, then do the slow work (`flyToTarget` fires before `addToCart` resolves for exactly this reason).
- Keep long lists paginated; do not render hundreds of cards into one page.
- Before adding a dependency, check its size; run `@next/bundle-analyzer` when a route feels heavy.

### 8.4 Rendering and streaming

- `cookies()` / `searchParams` make a route dynamic. Wrap the part that needs them in `<Suspense>` with a skeleton so the rest streams immediately (pattern: `ProductActionsWrapper` on the PDP).
- Skeletons reserve the final size (`modules/skeletons`) — a skeleton that collapses is a layout shift.
- Error boundaries exist: `(main)/error.tsx` and `(checkout)/error.tsx` (shared body in `modules/common/components/error-state`) plus `app/global-error.tsx`. A new route group needs its own `error.tsx`. Never render `error.message` to shoppers.
- Missing today, add before launch: field measurement of Web Vitals (`useReportWebVitals`).

### 8.5 SEO

- Every indexable page exports `generateMetadata`: title, description, `openGraph`, `alternates.canonical`. The store is single-language, so no hreflang.
- JSON-LD through `modules/common/components/json-ld` + `lib/util/structured-data.ts`: `Product` + `Offer` (VND price, availability from real stock) + `AggregateRating` + `BreadcrumbList` on PDP; `Organization` / `WebSite` on home. Image URLs must be absolute. Validate with Google's Rich Results Test.
- `app/sitemap.ts` and `app/robots.ts` are the sitemap/robots source; a new indexable route type is added there. Filtered listing URLs (`?minPrice=…`, `?color=…`) stay canonical to the unfiltered page.
- One `<h1>` per page; product and category names are real text, not text baked into images.
- A structured-data rating must come from real customer reviews (see §12).

### 8.6 Performance checklist

- [ ] One `priority` image per viewport; correct `sizes` everywhere
- [ ] No new `"use client"` higher than it needs to be
- [ ] Every new `lib/data` read states its cache policy
- [ ] No layout shift from images, fonts, banners or skeletons
- [ ] New third-party script justified and loaded via `next/script`
- [ ] Checked at 390px on a production build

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

## 11. Conversion & merchandising

Rules for anything a shopper sees between landing and paying. The reference numbers are Baymard Institute's survey of why shoppers abandon a checkout (US shoppers; treat as direction, not as Vietnamese data): extra costs too high 40%, delivery too slow 20%, didn't trust the site with payment details 19%, forced account creation 18%, checkout too long or complicated 17%, site errors 17%, unsatisfactory returns policy 13%, couldn't see the total cost up front 12%.

### 11.1 Honest promises

- **No promise without a mechanism.** Free-shipping thresholds, discounts, loyalty points, return windows and delivery times may appear in the UI only when the backend actually applies them (a shipping rule, a promotion, a module) or the business has confirmed the policy in writing. A promise the checkout does not honour is the "extra costs" abandonment reason, self-inflicted.
- **One source per number.** A threshold or percentage lives in one constant (or comes from the backend) and every surface reads it. The free-shipping threshold is currently duplicated as text in a dozen components — consolidate it when it is next touched.
- No fake urgency: no invented countdowns, stock counters or "X people are viewing this". Low-stock messages come from real `inventory_quantity`.
- Sale badges and struck-through prices come from the price list (`calculated_price` vs `original_price`), never hardcoded.

### 11.2 Cost and delivery clarity

- Show the shipping cost (or the real free-shipping rule) on the product page and in the cart, before checkout begins.
- The cart and every checkout step show the full total: subtotal, shipping, discount, final amount in VND.
- State the delivery estimate and the return policy where the buy decision is made (PDP panel, cart), not only in the footer.

### 11.3 Checkout

- **Guest checkout stays available.** Never force an account before payment; offer one after the order.
- **COD first.** It is the default and best-understood method here; other methods shown as "coming soon" must not look selectable.
- Ask only for what fulfilment needs. Address is province → ward (§ VN address in `CLAUDE.md`); the phone field is validated and uses `inputMode="tel"`; never add optional fields "for later".
- Validate inline, keep what the shopper typed after an error, and say how to fix it in Vietnamese.
- No surprises at the last step: nothing may be added to the total that was not visible in the cart.

### 11.4 Product discovery and the product page

- Product photos are the product. 3+ portrait photos per product, the first on a clean background, and photos must show the actual item and colour.
- Price, available sizes and the add-to-cart control are visible without scrolling on a phone. The mobile sticky buy bar stays.
- Sold-out sizes are shown but disabled, never hidden — hiding them reads as "this store doesn't carry my size".
- Size guide is one tap from the size selector.
- Reviews and rating are shown where they exist and say nothing where they don't (no "5★" placeholders).
- Quick-add on cards, the fly-to-cart animation and the persistent cart icon keep shoppers browsing after adding — do not replace them with a redirect to the cart.
- Empty states sell: an empty cart, search with no results and a 404 all offer products or categories to continue with.
- Categories and collections with no products are hidden from navigation.

### 11.5 Mobile first

- Design and test at 390px before desktop. Tap targets are at least 44×44px; nothing important depends on hover (quick-add has its "+" toggle for this reason).
- The bottom nav and sticky bars must never cover a primary button or the last form field (`.*-safe` utilities).
- Keep text inputs at 16px or larger so iOS does not zoom the page on focus.

### 11.6 Measurement

There is **no analytics in the storefront today**, so no conversion claim about this store can be checked. When it is added:

- Use GA4's ecommerce event names, in funnel order: `view_item_list`, `select_item`, `view_item`, `add_to_cart`, `add_to_wishlist`, `view_cart`, `remove_from_cart`, `begin_checkout`, `add_shipping_info`, `add_payment_info`, `purchase` (plus `view_promotion` / `select_promotion` for banners).
- Send `currency: "VND"` with every `value`; each item carries `item_id` and `item_name`; `purchase` carries the order's `transaction_id`. Prices are sent as-is (never ×100 or ÷100).
- Fire `purchase` once per order (guard against the confirmation page being reloaded).
- One tracking helper in `lib/`, called from the existing add-to-cart / checkout code paths — no `gtag()` calls scattered through components.
- A change made "to lift conversion" names the metric it expects to move, and is checked against it afterwards.

### 11.7 Conversion checklist

- [ ] Every promise on the page is backed by a mechanism or a confirmed policy
- [ ] Total cost visible before checkout; no new cost at the last step
- [ ] Guest checkout and COD still work end to end
- [ ] Buy controls reachable without scrolling at 390px
- [ ] Empty and error states offer a next step

---

## 12. Pre-launch checklist

The demo data and placeholders below are fine for development and must not reach real customers.

- [x] **Free shipping threshold** — applied by the backend as a conditional 0₫ price on both VN shipping options (`item_total >= threshold`). The operator sets the threshold in admin → "Nội dung cửa hàng"; saving moves the price rule in the same workflow, and storefront copy uses the `{freeship}` placeholder, so promise and charge cannot drift. Seed default 500.000₫ (`apps/backend/src/scripts/shared/vn-shipping.ts`; storefront fallback in `lib/util/free-shipping.ts`). Never hardcode "500K" in a component.
- [x] **Loyalty points and the 10% first-order discount** — removed from the UI; nothing implemented them. Re-add the copy only together with the mechanism.
- [x] **"Đổi trả 30 ngày miễn phí"** — confirmed by the owner on 2026-12-22 as the store's policy.
- [ ] **Seeded reviews** — `seed-fashion-vn.ts` creates approved reviews that feed the on-page rating and the `AggregateRating` structured data. Delete them before launch; publishing invented reviews misleads shoppers and breaches search-engine review guidelines.
- [ ] **Placeholder photography** — product and home photos are Unsplash stand-ins, not the actual products (`public/products/CREDITS.txt`, `public/hero/CREDITS.txt`).
- [ ] **Demo categories** — the empty English categories (Shirts, Sweatshirts, Pants, Merch) still show in the listing sidebar.
- [ ] **Quality gates** — fix `next lint`, then remove `ignoreDuringBuilds` / `ignoreBuildErrors` from `next.config.js`.
- [ ] **Production build** — `next build` currently **fails** prerendering `/404` (React error #31). Cause: the backend needs React 18 (Medusa admin) and the storefront React 19; npm hoists `next` to the repo root, and with the current, in-sync lockfile the root React is 18, so `next` renders with React 18 while the app code uses React 19. (The lockfile committed in git is out of sync with `package.json` and cannot be installed with `npm ci`.) Decide how to pin the layout — e.g. keep `next` and React 19 together inside `apps/storefront` — then run `next build && next start`, place a full COD order, and record real Lighthouse and Web Vitals numbers against §8.1. Check the layout with `npm ls react`.
- [ ] **Resilience** — set `NEXT_PUBLIC_BASE_URL` and `MEDUSA_BACKEND_URL` for the real domains.
- [ ] **Analytics** — wired per §11.6, with the consent handling the business decides on.
- [ ] **Payments** — only methods that work are selectable.

---

_Last updated: 2026-12-22. Keep in sync with `CLAUDE.md`._
