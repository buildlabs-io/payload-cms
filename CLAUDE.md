# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Scope

- Next.js 16 (App Router) application backed by Payload CMS 3, using Postgres.
- Treat `other/` as out of scope: do not inspect, edit, format, lint, test, or reference files from that directory unless the user explicitly asks for it.
- Never read or expose values from `.env`; use `.env.example` to understand configuration.

## Development Commands

- Requires Node.js 26 and pnpm 10+.
- `pnpm dev` — start Next.js on port 3361.
- `pnpm build` — production build.
- `pnpm typecheck` — `tsc --noEmit`.
- `pnpm lint` / `pnpm lint:fix` — ESLint across the repo; for focused work, prefer `pnpm exec eslint <files>` scoped to changed files.
- `pnpm format` — Prettier across the repo; prefer `pnpm exec prettier --write <files>` scoped to changed files rather than running it repo-wide.
- `pnpm check` — typecheck + lint:fix + format, all repo-wide; mutates files, avoid unless the user asks for a full sweep.
- `pnpm generate:types` — regenerate `src/lib/core/types/payload-types.ts` (root `payload-types.ts` only re-exports it) after changing any Payload collection/global schema.
- `pnpm generate:importmap` — regenerate `src/app/(payload)/admin/importMap.js` after changing admin-facing custom components.
- `pnpm generate:all` — runs both of the above.
- `pnpm reset` and `pnpm seed` are **destructive** database commands (`payload migrate:fresh`, then `seed` also loads demo data via `seed/run.ts`). Only run when explicitly requested.
- There is no automated test suite; validate manually (dev server / admin UI) when practical.

## Architecture

### Data access layer (DAL) — swappable fetch strategy

`src/lib/core/dal/index.ts` exports a single `DAL` object that all data-fetching code depends on (via the `DalStatic` interface in `src/lib/core/types/types.ts`), never a concrete adapter directly. Two implementations exist and are swapped by editing which import is active in `index.ts`:

- `queries.ts` (default/active) — uses the local Payload SDK directly; Payload and Next.js share one runtime (monolith mode).
- `api.ts` — fetches through Payload's REST endpoints (`/api/...`) via `fetch()`, for headless/decoupled deployments. In this mode, `revalidateTag()` must NOT be called from inside Payload collection hooks — a separate Next.js revalidation endpoint must be triggered after mutations instead.
- `base-dal.ts` — shared `BaseDal` class both adapters extend, holding adapter-agnostic resolution logic for the Archive block (`populateBy: "collection"` vs `"selection"`) so the "which docs does this archive show" logic isn't duplicated. `resolvePageLayout` is typed with a `this: <required methods>` parameter, so it runs against whichever subclass (`Queries`/`Api`) calls it.

When adding data-fetching logic, extend the `DalStatic` interface and implement it in both adapters, or the inactive adapter silently drifts out of sync.

### Content model & caching

- Collections/globals live in `src/lib/collections/` (`Pages`, `Blog`, `BlogComments`, `Media`, `SeoMedia`, `GalleryMedia`, `Users`, `SiteSettings`) and are registered in `src/payload.config.ts` / re-exported from `src/lib/collections/index.ts`.
- `Media`, `SeoMedia`, and `GalleryMedia` are separate upload collections with different intended uses and generated image sizes (see comments in each file): `Media` is generic hero/content-block images with no size variants (editors crop manually); `SeoMedia` always generates `og` (1200x630) and `card` (480x320) variants for the SEO tab's meta image; `GalleryMedia` generates one small variant for the Gallery block. Use the matching upload relationship rather than treating them as interchangeable.
- `src/lib/collections/hooks.ts` implements tag-based revalidation: `makeRevalidateHooks(collection)` builds `afterChange`/`afterDelete` hooks that call `revalidateTag` on `${collection}-${slug}` (old and new slug on rename) plus the sitemap tag. Redirects have their own `revalidateRedirect`/`revalidateDeleteRedirects` keyed by the `from` field. Any schema or mutation change must preserve this tagging convention or cached pages will go stale.
- Every cache entry also carries the `all` tag (`AppConst.CACHE_TAG_ALL`). The secret route in `src/app/(frontend)/revalidate` revalidates it to refresh the whole site; keep that number private.
- `mediaTransformUploadHook` (also in `hooks.ts`) intercepts image uploads, converts non-webp images to webp via `sharp`, and rewrites filename/size/dimensions on the upload record before it's persisted — applies to both local and cloud storage upload paths.
- Media storage is provider-swappable via `STORAGE_PROVIDER` (`s3` | `vercel` for Vercel Blob | unset = local disk), read through `src/lib/core/config.ts`. S3-compatible config supports AWS S3, Cloudflare R2, MinIO, etc.

### Blocks (page-builder pattern)

Payload "layout" blocks are a two-sided registration: a Payload field config (defines the CMS schema/admin UI) and a React renderer, both under `src/components/blocks/<Name>/`. `BlockList` in `src/components/blocks/block-list.tsx` renders blocks from a map of `blockType` to component: `pageBlocks` in `blocks/page-blocks.tsx` for pages, and `baseBlocks` in `blocks/base-blocks.ts` for the header, footer and popup (the default, so they pass only `blocks`), which `pageBlocks` extends. When adding a new block, register it in both places (the collection field config where it is used, e.g. `Pages`, and the map for those places); each map is type-checked against the block types the CMS allows. Blog-specific rendering (article card/list, hero) lives outside that generic map, in `src/components/blocks/blog-components.tsx` and `src/components/blocks/heros/blog-hero.tsx`, and is wired in directly where blog content is rendered rather than through `blockType`.

### Routing

- `src/app/(frontend)/` — public site: `[slug]/page.tsx` (generic page renderer), `blog/` and `blog/[slug]` (article list/detail), `preview/` (draft preview: enter, `exit`, and the demo `reset`), `revalidate/<number>/` (the secret route that refreshes the whole site), plus `layout.tsx`, `error.tsx`, `not-found.tsx`, `loading.tsx`.
- `src/app/(payload)/` — Payload admin (`admin/[[...segments]]`) and the REST API catch-all (`api/[...slug]`). Largely framework/generated integration code.
- `robots.ts` / `sitemap.ts` at the `src/app/` root.

### Configuration

- All env var access is centralized in `src/lib/core/config.ts` (`appConfig`), typed via `AppConfig`. Add new variables there (not scattered `process.env` reads) and document them in `.env.example`.
- Locale is a single global switch: `NEXT_PUBLIC_LANG` (`en` | `he`), resolved to a `LocaleConfig` (dir, Intl locale, timezone, RTL flag) in `config.ts`. `next-intl` frontend message files are `src/lib/intl/messages/en.json` / `he.json` (compiled at build time by the next-intl plugin in `next.config.ts`) — keep keys in sync between them and preserve RTL behavior for `he`. Payload-admin Hebrew UI translations are separate, routed through `src/lib/intl/admin.ts` (collection/block label maps) and `src/lib/intl/admin.he.json` — don't conflate the two i18n systems.

### Seeding

- `seed/index.ts` (`SeedService`) resets the DB (`payload migrate:fresh`-driven) and loads locale-specific demo data from `seed/data/mock-data-${NEXT_PUBLIC_LANG}.json` (`mock-data-en.json` / `mock-data-he.json`); `mock-data-example.json` is a non-loaded reference/example dataset. `seed/helpers.ts` provides `hydrateSeedRichText`, which expands the seed JSON's shorthand `{ "__richText": "markdown-ish string" }` nodes into full Lexical rich-text trees, and other authoring shortcuts (e.g. `__PLACEHOLDER__` string tokens that `SeedService.injectData` replaces with real uploaded-media/document IDs after creation).
- Seed JSON top-level keys must match `SeedService.mockData` (`siteSettings`, `forms`, `pages`, `blog`) and each blog article's field names must match `Blog`/`BlogComments` schema (e.g. `relatedArticles`, not `relatedPosts`); a stale key silently fails to seed rather than erroring.
- `__richText` supports headings, lists, `**bold**`, `[links](/path)` and `| tables |`. An optional `faqs: { title, items: [{ question, answer }] }` next to it is added as a FAQ block at the end of the article.
- The admin account the seed creates is the `user` key (`name`, `email`, `password`) of each seed JSON file.

## Conventions

- TypeScript strict mode. Use path aliases `@/*`, `@/payload-types`, `@payload-config` instead of long relative imports.
- 2-space indentation, double quotes, semicolons; imports grouped as external, internal (`@/...`), relative, then type-only.
- Prefer Server Components; add `"use client"` only when browser APIs, state, effects, or event handlers require it.
- Each interactive area has one client boundary. Only a module that a server component imports directly carries `"use client"` (`layout/header-client.tsx`, `shared/lazy.tsx`, `error.tsx`); modules used only inside a boundary do not repeat it and are imported normally (the popup inside `header-client.tsx`; the admin bar is loaded there with `next/dynamic`, since only editors need it). Small controls on every page (menu links, the mobile menu, the theme button in `blocks/layout/theme-toggle.tsx`, the accessibility panel in `layout/accessibility-panel.tsx`) are rendered on the server with a `data-*` hook, and `header-client.tsx` adds their behaviour.
- The block maps live in separate files on purpose: the layout imports only `baseBlocks`, so page-only blocks (forms, galleries, card rows) stay out of the code every page loads. A block the header, footer or popup can hold goes in `baseBlocks`; a page-only block goes in `pageBlocks`.
- Build a page or article address with `getDocPath` in `src/lib/core/utilities.ts` (the home page is `/`); links, the sitemap, `llms.txt`, JSON-LD and redirects all use it.
- The browser gets only the messages its client components translate (`general` and `blocks.form`, picked in `src/lib/providers/intl.tsx`). A client component that translates another namespace needs it added there.
- Editors get draft preview and the admin bar. The admin's live preview (the eye) and its preview button open `/preview`, which checks `PREVIEW_SECRET` and a signed-in user, turns on draft mode and redirects to the page; `/preview/exit` turns it off. In draft mode the DAL reads the latest draft without the cache. `header-client.tsx` asks `/api/users/me` once (on screens wide enough for the bar) and loads `layout/admin-bar.tsx` only for an editor or a preview; that bar also refreshes the page after a save while previewing. The save hooks expire the cache at once (`revalidateTag(tag, { expire: 0 })`), so the published page shows a change on the next visit.
- `/preview/reset` wipes the database and reloads the demo seed, with no sign-in: it exists for the public demo (the `reset-data` page). Never deploy it on a site with real content.
- One component, hook or provider per file, exported with `export default`; small helpers and types it owns sit beside it as named exports. Files that deliberately group several small, equal-weight pieces (`shared/blog-components.tsx`, `shared/elements-ssr.tsx`, `shared/lazy.tsx`, `layout/navigation.tsx`) keep named exports. Payload configs keep the Payload convention of named `const` exports.
- `cn()` only joins class names; it does not resolve Tailwind conflicts. Never pass a class that a component already sets for the same property: give the component a prop instead.
- A heavy client component that only some pages show (forms, carousels) is imported through `src/components/shared/lazy.tsx`, so other pages never download it.
- `src/lib/core/types/payload-types.ts` (and its root re-export `payload-types.ts`) and `src/app/(payload)/admin/importMap.js` are generated — use their generator commands rather than hand-editing.

## Verification

- For ordinary TypeScript changes: `pnpm typecheck` and ESLint scoped to changed files (or `pnpm exec eslint .`).
- For routing, config, server/client boundary, or production-behavior changes: `pnpm build` when the required env vars and database are available.
- Manually check affected frontend pages and Payload admin behavior when automated checks can't cover the change; report any validation that couldn't run due to missing services/env.
