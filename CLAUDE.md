# CLAUDE.md — Project Instructions

Instructions for AI agents and developers working in this repo. **Living document** — update it whenever a new convention, gotcha, or decision is established (see [Maintaining this file](#maintaining-this-file)).

> Precedence: user's explicit request > this file > model defaults. Keep it concise and high-signal; link out for depth instead of pasting long content.
>
> 📖 **Deep detail with code examples (correct vs wrong): [`docs/code-standards.md`](docs/code-standards.md).** This file is the short contract; that file is the reference.
>
> 🎨 **UI design source (AUTHORITATIVE): `apps/storefront/tailwind.config.js` + `src/styles/globals.css`**, summarized in `docs/code-standards.md §3.8`. Storefront brand is **Puzzles**. The look is editorial: bone background, near-black type, **square corners**, uppercase tracked labels, serif display headings (Playfair Display) over Inter, black footer. The earlier `design_handoff_routine_ecommerce/` handoff (warm, rounded) is superseded and not in the repo.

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
- Seed VN fashion catalog (region VND + products + reviews + **VN shipping options**, idempotent) → `npx medusa exec ./src/scripts/seed-fashion-vn.ts` (run after `db:migrate`). Admin review moderation lives at `/app/product-reviews`. **Fulfillment is self-handled** — the seed creates two shipping options on the `manual` provider (`manual_manual`, NO 3rd-party carrier integration): **"Giao qua đơn vị vận chuyển"** (30.000₫, shop books a carrier itself) and **"Tự giao nội thành"** (25.000₫, shop delivers directly). Both are **free once the cart's items reach the free-shipping threshold** (default 500.000₫, editable in admin → "Nội dung cửa hàng"; a second, conditional 0₫ price on each option; existing databases get it from `npx medusa exec ./src/scripts/set-free-shipping-vn.ts`). Both scoped to the "Việt Nam" service zone (country `vn`) + VN region price. Gender is modeled as product **categories** `Nam` (handle `men`) / `Nữ` (handle `women`); every product belongs to its type category **plus** one/both gender categories (`unisex` → both). Storefront NAM/NỮ nav tabs link to `/categories/men` · `/categories/women`, so keep those handles stable (English route slugs). Re-running the seed backfills gender categories onto existing products via `updateProductsWorkflow`.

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

**Collections (Bộ sưu tập):** VN product collections seeded via `npx medusa exec ./src/scripts/seed-collections-vn.ts` (Thu Đông 2026 / Everyday Basics / Đường Phố / Công Sở; each product → one collection). Medusa collections have **no native image field** — the cover lives in `metadata.thumbnail` (a self-hosted `/hero/*.jpg` path). Storefront reads it: home `collections-showcase`, `/collections` index, `/collections/[handle]` detail (`lib/data/collections.ts` uses `revalidate: 60`, **not** indefinite `force-cache`, so admin image edits appear within ~1 min; `getCollectionByHandle` requests `id,title,handle,metadata,*products` — a bare field list replaces the defaults, so the cover, title and handle must all be named). Admin sets it via the **collection-thumbnail widget** (`src/admin/widgets`, zone `product_collection.details.side.after`) **or** the media-manager **Bộ sưu tập** tab (`src/admin/routes/media-manager/collections-panel.tsx`). Home hero photography + collection covers are royalty-free Unsplash in `apps/storefront/public/hero/` (see `CREDITS.txt`).

**Seasonal / campaign collections:** a collection's whole storefront presentation lives in its **metadata** as flat string keys, read by `apps/storefront/src/lib/util/collection-campaign.ts` (`readCampaign`): `thumbnail` + `description` (tiles), `eyebrow`, `hero_image` (setting it turns on the **campaign-style page**: full-bleed hero → Tất cả/Nam/Nữ tabs → products → story block → other collections), optional `hero_video` (muted loop over the hero photo, skipped for reduced-motion / data-saver; the photo stays the LCP image), `intro`, `story_title`/`story_body`/`story_image`, and `season_start`/`season_end` (`YYYY-MM-DD`, inclusive, Vietnam time). While today is inside the season the collection shows in the home **"Theo mùa"** block (`home/components/seasonal-spotlight`, renders nothing out of season), sorts first on `/collections` and carries a "Đang diễn ra" label; after the season it stays reachable. The Nam/Nữ tabs filter **server-side** (`collection_id` + gender `category_id`, URL param `gender=men|women`) and appear only when both sides have products. Operators edit all of it — and create a collection — in admin → "Tuỳ chỉnh ảnh" → **Bộ sưu tập** (`media-manager/collections-panel.tsx`); products are still assigned on the native collection page. A product belongs to **one** collection, so a seasonal collection needs its own products: `npx medusa exec ./src/scripts/seed-seasonal-collections-vn.ts` seeds the samples "Noel 2026" and "Năm Mới 2027" (8 products, categories Áo len / Áo khoác / Áo dài; idempotent). `getCollectionByHandle` must name `id,title,handle` in `fields` — a bare field list replaces the defaults.

**Categories (danh mục) — custom cover + name:** product categories also have **no native image field** → cover lives in `metadata.thumbnail` (same convention as collections). The **category-thumbnail widget** (`src/admin/widgets/category-thumbnail.tsx`, zone `product_category.details.side.after`) lets an operator upload a cover image **and** edit the display **name** (writes the native `name`, not a metadata override) from one place; the upload URL is normalised to the admin origin (same File-URL fix as banners). Storefront **CategoryTiles** (home) prefers `metadata.thumbnail`, falling back to a representative product photo — its `listCategories` fetch requests `metadata` in `fields`; it shows **only real top-level categories** (no placeholder-label fillers) and **excludes** the gender categories `men`/`women` (already in header nav + gender banners). The home **gender-banners** ("Bộ sưu tập NAM/NỮ") is an async server component that also uses the `men`/`women` category `metadata.thumbnail` as its cover, falling back to bundled `/hero/*.jpg`. Two admin surfaces set it: the detail widget above (edit-only, native category page) **and** the **Categories tab** of the consolidated media-manager page (`src/admin/routes/media-manager/categories-panel.tsx`, see the media-manager entry below) that faithfully clones native Categories (nested tree list, **drag-and-drop reordering** within a sibling level via `@dnd-kit` — writes sequential `rank`, optimistic cache patch so rows don't snap back, cross-parent drops rejected, full create/edit/delete, all native fields Title/Handle/Description/Status/Visibility/parent, and **product assignment** via `POST /admin/product-categories/:id/products {add,remove}`) **plus** an image-upload field in the create+edit modal (Medusa admin has no injection zone inside the native category *create* form, so a custom page is the only way to attach an image at creation). The panel calls core admin category endpoints (`sdk.admin.productCategory.create/update/delete/updateProducts`); `handle` is omitted on create so Medusa auto-slugifies it from the name. Native "Categories" is intentionally **kept** for now (parallel testing) — remove only when the user confirms.

**Media manager — one page for all cover images:** `src/admin/routes/media-manager/page.tsx` → route `/app/media-manager`, Extensions label **"Tuỳ chỉnh ảnh"** — a single tabbed page (`@medusajs/ui` `Tabs`) gathering every storefront cover-image surface: **Banner** (`banners-panel.tsx`), **Danh mục / Categories** (`categories-panel.tsx`, the full category clone above), **Bộ sưu tập / Collections** (`collections-panel.tsx`: create a collection and edit its cover, campaign page content and season dates — see "Seasonal / campaign collections"; products are still assigned on the native page). **Only `page.tsx` registers as a route** — the `*-panel.tsx` siblings are plain component imports (Medusa admin only routes `page.tsx`), so no path collides with native `/app/categories` or `/app/collections`. Each panel owns its own React Query + mutations; inactive tabs unmount (Radix), so their queries idle until opened.

**Custom modules built (screens 11–12):** `wishlist` (module name camelCase `wishlist`) → `GET/POST /store/customers/me/wishlist` + `DELETE .../[productId]`; `productReview` (module name `productReview`, folder `product-review`) → `GET`(public, approved-only)`/POST`(auth) `/store/products/:id/reviews`, admin `GET /admin/product-reviews` + `POST .../:id/status`. Both store product refs as text ids (no module link); reviews moderate via `status` enum (pending→approved). After pulling, run `npx medusa db:migrate` to create `wishlist_item` + `product_review` tables.

**Home banners / campaigns:** `homeBanner` (module name camelCase `homeBanner`, folder `home-banner`) → admin CRUD `GET/POST /admin/home-banners`, `POST/DELETE /admin/home-banners/:id`; public `GET /store/home-banners` returns only **live** banners (is_active + within optional `starts_at`/`ends_at`), ordered by `rank`. Fields: title/eyebrow/subtitle/cta_label/image_url/video_url (optional muted loop over the image; path or uploaded `.mp4`)/link_url/rank/is_active/starts_at/ends_at. `link_url` is a **free-form storefront path** (e.g. `/collections/sale-20`, `/categories/men`) — a sale campaign links to a Collection the admin creates (no separate "sale" concept). The **Banner tab** of the media-manager page (`src/admin/routes/media-manager/banners-panel.tsx`, Extensions **"Tuỳ chỉnh ảnh"**) uploads the image via Medusa's built-in File module (`sdk.admin.upload` → served from backend `/static`; storefront `next.config` already allows `localhost`). **File-URL port gotcha:** the local file provider defaults `backend_url` to **:9000**, but this server runs on **:9001** → uploaded URLs would be unreachable (broken preview + broken home image). Fixed two ways: (1) `medusa-config.ts` configures `@medusajs/medusa/file` → `@medusajs/medusa/file-local` with `backend_url = ${MEDUSA_BACKEND_URL || http://localhost:9001}/static` (set `MEDUSA_BACKEND_URL` in prod; **restart backend** to apply); (2) the admin upload handler normalises the returned file URL to `window.location.origin` (the admin is served from the backend origin) so uploads work even before restart. After pulling, run `npx medusa db:migrate` to create the `home_banner` table.

**Store content (editable storefront copy + settings):** `storeContent` (module name camelCase `storeContent`, folder `store-content`) keeps one JSON document (key `storefront`, shape + defaults in `modules/store-content/content.ts`): **free-shipping threshold**, **announcement-bar lines**, **"Mua theo giá" price bands**, the **four promises** at the bottom of home, the **brand-story block**, the **social-feed heading** (`social`: eyebrow/title/body + optional hashtag and profile link), and the copy of the **/offers** and **/about** pages. Admin `GET/POST /admin/store-content`, public `GET /store/store-content`; admin page **"Nội dung cửa hàng"** (`src/admin/routes/store-content`, form helpers in `fields.tsx`). POST runs `saveStorefrontContentWorkflow`, which also **moves the "free from X" shipping price rule** when the threshold changed (`steps/plan-free-shipping-prices.ts` → core `updateShippingOptionsWorkflow`). **Gotcha:** change that rule by *replacing* the 0₫ price (omit its id, add a new price with `rules`); passing `rules` on an existing price id stores them malformed. Any text may contain **`{freeship}`**, which the storefront replaces with the threshold written short ("500K"). Storefront reads everything through `getStorefrontContent()` (`lib/data/store-content.ts`; fallback copy in `lib/util/store-content-fallback.ts`); client components get the threshold/label as props. A new editable block = extend the type, defaults, zod schema, admin form and storefront fallback — no migration. After pulling, run `npx medusa db:migrate` to create `store_content`.

**Admin → storefront sync (instant):** every admin change to catalog or content tells the storefront to refresh at once — `src/lib/revalidate-storefront.ts` → storefront `POST /api/revalidate`. Core entities go through `src/subscribers/storefront-revalidate.ts`; custom admin routes call the helper after their workflow. Needs `REVALIDATE_SECRET` (identical in `apps/backend/.env` and `apps/storefront/.env.local`) and backend `STOREFRONT_URL`; without them edits still appear within ~1 min. Details and the checklist for new data: `docs/code-standards.md` §3.2.

**Customer outfit posts (social feed):** `socialPost` (module name camelCase `socialPost`, folder `social-post`) holds photos customers posted on social media wearing the brand, **picked by an operator** — nothing is pulled from Instagram/TikTok automatically (that needs a Meta business app + token; it could later write into the same table). Fields: image_url, platform (`instagram|tiktok|facebook`), post_url, author_handle (stored without `@`), caption (used as image alt), `product_handles` (text array, max 4 — product handles, no module link), `permission_confirmed`, rank, is_active. **Consent is enforced:** the create step refuses a post without `permission_confirmed`, and the public route returns only active + confirmed posts. Admin CRUD `GET/POST /admin/social-posts`, `POST/DELETE /admin/social-posts/:id`; public `GET /store/social-posts` (shopper-facing fields only, max 24). Managed in "Tuỳ chỉnh ảnh" → tab **Mạng xã hội** (`media-manager/social-panel.tsx`: upload, account name (required there), link, consent checkbox). `caption` and `product_handles` still exist on the model and API but are **not shown on the storefront or in the admin form** (the card shows only the account name). The section heading, optional brand hashtag and profile link live in store content (`social` block, "Nội dung cửa hàng"); both optional fields are empty by default — never invent a handle or hashtag. Review-only samples: `npx medusa exec ./src/scripts/seed-social-posts-demo.ts` adds 8 Unsplash placeholders (`apps/storefront/public/social/demo-outfit-*.jpg`, placeholder account name `ten_tai_khoan`, no link); the same command with `SOCIAL_DEMO=remove` deletes them — **they are not customers and must be removed before launch** (invented social proof). After pulling, run `npx medusa db:migrate` to create `social_post`.

**Newsletter opt-in:** `newsletterSubscriber` (module name camelCase `newsletterSubscriber`, folder `newsletter`) — footer "Đăng ký nhận ưu đãi" form (every page) persists emails. Public `POST /store/newsletter` (`{email, source}`, **idempotent** — email unique+lowercased, re-subscribe returns `created:false`, never errors); admin `GET /admin/newsletter-subscribers`. Storefront `modules/layout/components/newsletter` calls it via `sdk.client.fetch` (client component). Admin page **"Đăng ký nhận tin"** (`src/admin/routes/newsletter`) lists subscribers + **CSV export**. After pulling, run `npx medusa db:migrate` to create `newsletter_subscriber`.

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
- **Add-to-cart / add-to-wishlist give NO toast** — instead a product image flies into the target icon via `flyToTarget("cart"|"wishlist", sourceEl, imageUrl)` (`lib/util/fly-to-target.ts`, DOM + Web Animations, reduced-motion aware). New add controls must pass the clicked element (`e.currentTarget`) as source; the cart/wishlist icons carry `data-fly-target="cart"|"wishlist"` (header on desktop, bottom-nav tab on mobile — whichever is visible wins). Keep the global `<Toaster>` for error/login toasts only.
- Prefer **RSC + server data functions** (`lib/data/*`) for reads; keep client components lean. Filters/state should live in URL search params (SSR-friendly, shareable).
- Path aliases: `@lib/*`, `@modules/*`. Reuse existing modules under `src/modules/*` before creating new ones.
- **Error boundaries:** `(main)/error.tsx`, `(checkout)/error.tsx` (shared `common/components/error-state`) and `app/global-error.tsx`; a new route group needs its own.
- **Mobile web PWA (mobile-only):** installable + offline app-shell via hand-written `public/sw.js` (network-first navigations, SWR for static, `/offline` fallback — never caches Medusa API) registered by `service-worker-register` **prod-only + `matchMedia("(max-width:1023px)")`** (no SW / no install prompt on desktop); `app/manifest.ts` → `/manifest.webmanifest`; icons in `public/icons/`. Mobile chrome (`layout/components/{bottom-nav,mobile-app-bar}`, `.sticky-bottom-bar`, `.*-safe`) is **mobile-only (`small:hidden`, `<1024px`)** — keep desktop layouts intact. Global Nav stays the persistent header; don't add per-screen app bars on tab destinations.
- **Header / mega-menu:** `layout/templates/nav` is a 3-zone grid (logo · menu · search+icons). The "Cửa hàng" entry opens a full-width mega-menu (`layout/components/mega-menu`, server component: categories + collections columns, image tiles from `metadata.thumbnail`), revealed by `nav-links` (client) on hover/focus. The panel is positioned against `<header>`, so keep `<nav>` and the wrappers around `NavLinks` non-positioned. Desktop only; mobile keeps logo + cart + bottom nav. Empty categories are hidden from the mega-menu, footer and home tiles.
- **Product card quick-add:** `products/components/product-preview` renders a `quick-add` client island over the image: variants grouped colour → size (`buildQuickAdd`), one click adds via `addToCart` + `flyToTarget`. Hover/focus on desktop, a "+" toggle on touch. Card links and overlay buttons are siblings — never nest a button in the card `<a>`.
- **Product page (PDP):** wide photo grid on the left (`image-gallery`: two-up then one full-width, repeating; every photo opens the lightbox; swipe strip on mobile) + a narrow **sticky** buy panel on the right (title, rating, price, options with the size-guide link in the size row, CTA, then `product-details` — native `<details>` panels for description / material / delivery, a server component). Reviews are a full-width section below (`#reviews`), then related products. Works best with 3+ portrait (2:3) photos per product.
- **Product photos:** self-hosted in `apps/storefront/public/products/<handle>-<n>.jpg` (3 portrait 1200×1800 shots each, royalty-free Unsplash placeholders — see `CREDITS.txt` there) and stored on the product as **storefront-relative** paths (`/products/…`), same idea as collection covers. Consequence: they render on the storefront but **not as thumbnails in the Medusa admin** (the admin resolves them against the backend origin). `seed-fashion-vn.ts` writes these paths on a fresh DB; `npx medusa exec ./src/scripts/set-product-images-vn.ts` applies them to an existing one. JSON-LD turns relative image paths into absolute URLs. Product reads in `lib/data/products.ts` use `revalidate: 60` (not indefinite `force-cache`), so admin edits to photos/prices/stock show within ~1 min.
- **Home / cover photos:** `apps/storefront/public/hero/` holds the hero fallback slides (`slide-*.jpg`), Nam/Nữ banners (`gender-*.jpg`), the story block (`story.jpg`) and bundled collection covers (`cover-*.jpg`); sources in `CREDITS.txt`. **Never overwrite a photo in place** — `next/image` caches optimized files by URL for 7 days, so a replacement needs a new filename plus an updated reference. `seed-collections-vn.ts` moves collections off retired bundled covers but leaves operator-set covers alone. Category reads (`lib/data/categories.ts`) also use `revalidate: 60`.
- **Home sections (in order):** hero → `seasonal-spotlight` (only while a collection is in season) → `price-links` (store pre-filtered by `minPrice`/`maxPrice`) → `category-tiles` → `gender-banners` → `new-arrivals` → `collections-showcase` → `lookbook` (split story block) → `social-feed` (customer outfit strip; renders nothing with no posts) → `usp-strip`. The newsletter form lives in the footer (`layout/components/newsletter`), so it appears on every page.
- **Background video:** one shared client leaf, `modules/common/components/background-video` (`<BackgroundVideo src active? />`), laid over a photo that stays the first paint / LCP image. It requests nothing until hydration, is skipped for reduced-motion and data-saver, plays only while on screen (and `active`), and fades in once frames play. Used by the home hero (banner `video_url`, or the first built-in slide), the brand-story block (`story.video_url` in store content, optional — may be empty), the "Theo mùa" panels and the collection hero (collection `hero_video`). The hero carousel mounts it for the current slide only (edge clones would play the clip twice) and holds a video slide 11 s instead of 7 s. Clips are self-hosted in `apps/storefront/public/video/` (silent 720p H.264, ~10 s, ~1 MB, `+faststart`; sources and licence in `CREDITS.txt` there — Mixkit "Stock Video Free License" only, never its "Restricted" clips). `public/sw.js` does not cache `.mp4` — keep it that way (Range requests). Built-in hero slides make no price or discount claim.
- **Social feed (home):** `home/components/social-feed` — server component (`listSocialPosts` in `lib/data/social-posts.ts`, cache tag `social-posts`) + one client leaf `auto-scroll-row.tsx`. The row is a normal horizontal scroll container that drifts by nudging `scrollLeft` (so swipe/trackpad/keyboard still work); it pauses on hover, focus, touch and off screen, loops via an `inert` + `aria-hidden` second copy **only when one set of photos is at least as wide as the row** (measured on the client, re-measured on resize — a narrower set stays still and centred, otherwise the same photo would show twice), and is a plain swipe list for reduced-motion. Each post is a **card laid out like a social post**: a header with a round avatar (the account's initial — profile pictures are not stored) and `@account`, then the 4:5 photo; nothing else (owner's decision 2026-12-22: no description, no product list). The whole card opens the original post (new tab, `rel="noopener noreferrer"`).
- **Home hero banners:** `modules/home/components/hero` is a **server** component (`index.tsx`) that fetches admin-configured banners via `lib/data/home-banners.ts` (`listHomeBanners`, `revalidate: 60` — short TTL so admin edits appear within ~1 min, **not** indefinite `force-cache`) and renders the client `hero-carousel.tsx`. Falls back to built-in `FALLBACK_SLIDES` when no banner is live, so home never renders empty. Banner `image_url` may be an absolute backend `/static` URL (uploaded) or a local `/hero/*.jpg`. Managed from admin **"Tuỳ chỉnh ảnh" → tab Banner** (see §4 `homeBanner`).
- **SEO structured data (JSON-LD):** builders in `lib/util/structured-data.ts` (`productJsonLd`/`breadcrumbJsonLd`/`organizationJsonLd`/`websiteJsonLd`, brand `Puzzles`), rendered via `modules/common/components/json-ld` (escapes `<`). PDP emits Product+Offer+AggregateRating (rating from the `productReview` module) + BreadcrumbList; home emits Organization+WebSite (SearchAction); category/collection emit BreadcrumbList. Absolute URLs use `getBaseURL()` (`NEXT_PUBLIC_BASE_URL`) — keep that env in sync with the storefront port.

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
- **VN-only single region:** the store has exactly one region (**Việt Nam / VND**); the demo Europe/EUR region + English demo products were removed via `src/scripts/make-store-vn-only.ts` (idempotent — deletes non-VND regions, releases test reservations, deletes demo products by handle, sets `supported_currencies` to VND-only). This is why the checkout `country_code` can be hard-fixed to `vn`. If a fresh DB ever has extra regions/currencies, re-run that script. Middleware caches the region map ~1h → restart storefront after region changes.
- **VN address (2-tier, post Nghị quyết 202/2025/QH15):** the merger abolished the district (Quận/Huyện) tier — addresses are now **Tỉnh/Thành phố → Phường/Xã** only. Field mapping: `province` = Tỉnh/Thành phố (**dropdown** of the 34 units in `lib/util/vn-provinces.ts`, 6 cities + 28 provinces), `city` = Phường/Xã (text). The old `company`=ward / `city`=district mapping is gone. **Store is VN-only** → the country selector is removed everywhere; `country_code` is a hidden field defaulting `vn`. `postal_code` is optional. Applies to checkout `shipping-address`/`billing_address` **and** account `add-address`/`edit-address-modal`/`profile-billing-address`. Phone validated via `VN_PHONE_PATTERN`. Storefront default country segment is `/vn` (`middleware.ts` fallback + `NEXT_PUBLIC_DEFAULT_REGION`).

Confirm with the user before treating provisional decisions as final.

---

## 9. Performance & conversion (short contract)

Full rules, numbers and checklists: [`docs/code-standards.md` §8](docs/code-standards.md#8-seo--performance), [§11](docs/code-standards.md#11-conversion--merchandising), [§12 pre-launch](docs/code-standards.md#12-pre-launch-checklist).

- **Phone first.** Design, test and judge speed at 390px; nothing important depends on hover.
- **Images:** one `priority` image per viewport (the LCP element), real `sizes`, fixed aspect boxes, new filename when a photo is replaced.
- **JS:** Server Component by default; `"use client"` on the smallest leaf; `import x from "lodash/x"`; third-party scripts only via `next/script`.
- **Caching:** every `lib/data` read states its policy — operator-edited catalog and content use `getCatalogCacheOptions` (instant refresh from admin + `revalidate: 60` fallback), per-customer data tagged and revalidated after mutations. No indefinite `force-cache` on catalog data.
- **Measure on a production build** (`next build && next start`), never on the dev server. `next build` currently fails on `/404` (React 18 hoisted at the repo root next to `next`, React 19 in the storefront) — see `docs/code-standards.md` §12. Targets: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1.
- **Gate:** `npx tsc --noEmit -p .` in `apps/storefront` before calling work done — `next lint` is broken and the build ignores type errors (fix tracked in §12).
- **No promise without a mechanism.** Free shipping, discounts, loyalty, return windows appear in the UI only when the backend applies them or the policy is confirmed. Free shipping is real: a conditional 0₫ shipping-option price (`item_total >= threshold`, items after discounts) whose threshold the operator sets in admin → "Nội dung cửa hàng"; copy uses `{freeship}` / `free_shipping_label`, never a literal "500K". The 30-day returns policy was confirmed by the owner (2026-12-22).
- **No fake urgency or invented social proof**; badges, sale prices and stock messages come from real data.
- **Checkout:** guest checkout stays, COD is the default, total cost is visible before checkout and never grows at the last step.
- **No analytics exists yet.** When added: GA4 ecommerce event names, `currency: "VND"`, one helper in `lib/`.

---

## Maintaining this file

This file improves over time. Add an entry when you:
- establish a new convention, folder pattern, or naming rule;
- hit a non-obvious gotcha worth warning the next agent about;
- make an architecture/tooling decision (record the *why*, briefly);
- confirm or change a provisional decision in §8.

Rules for edits: keep it concise and scannable (this loads every session — bloat costs tokens). Put durable rules here; put deep detail in `docs/` and link to it. Remove rules that become false. Prefer editing an existing section over appending duplicates.

_Last updated: 2026-12-22._
