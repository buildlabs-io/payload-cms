# Repository Guidelines

## Scope

- This repository contains a Next.js 16 application backed by Payload CMS 3.
- Treat `other/` as explicitly out of scope: do not inspect, edit, format, lint, test, or use files from that directory unless the user specifically asks for it.
- During `/init`, only inspect the repository and create or update agent guidance. Do not run ESLint, TypeScript checks, builds, tests, formatting, development servers, or other validation commands.
- Preserve unrelated user changes. Check `git status --short` before editing and keep patches focused.
- Never read or expose values from `.env`; use `.env.example` to understand configuration.

## Project Layout

- `src/app/(frontend)/`: public App Router pages, including generic pages, `/blog/[slug]`, draft preview under `preview/` (enter, `exit`, and the demo `reset`), the secret site-refresh route under `revalidate/<number>/`, and the frontend layout.
- `src/app/(payload)/`: Payload admin and API routes. Much of this is framework integration or generated code.
- `src/components/blocks/`: Payload block configurations and their React renderers. When adding a block, register both its CMS config and renderer.
- `src/components/layout/`, `src/components/shared/`, `src/components/ui/`: reusable presentation components.
- `src/lib/collections/`: Payload schemas for pages, blog articles/comments, users, site settings, and the general, SEO, and gallery media collections; shared fields and cache-revalidation hooks also live here.
- `src/lib/core/`: runtime configuration, shared types/utilities, and the swappable data-access layer. Shared archive resolution lives in `dal/archive.ts`.
- `src/lib/intl/`: `next-intl` frontend configuration and English/Hebrew messages, plus the Hebrew Payload-admin translation plugin and translation data.
- `src/lib/providers/`: frontend providers and Payload plugin registration, including storage, redirects, SEO, forms, and admin translations.
- `src/lib/seo/`: metadata and structured-data helpers.
- `seed/`: destructive database reset and locale-aware demo-data seeding utilities; source data and seed media are under `seed/data/`.
- `public/`: static assets and locally stored upload collections when cloud storage is disabled.

## Development Commands

- Use Node.js 26 and pnpm 10 or newer.
- `pnpm dev`: start Next.js on port 3361.
- `pnpm build`: create a production build.
- `pnpm typecheck`: run TypeScript without emitting files.
- `pnpm lint`: run ESLint across this repository. For focused work, lint only the changed files with `pnpm exec eslint <files>`.
- `pnpm format`: format the entire repository. Do not run it as routine validation; format only files changed for the task with `pnpm exec prettier --write <files>`.
- `pnpm check`: runs type checking, auto-fixing ESLint, and repository-wide formatting. It mutates files; avoid it unless the user requests a full sweep.
- `pnpm generate:types`: regenerate `src/lib/core/types/payload-types.ts` after changing Payload schemas.
- `pnpm generate:importmap`: regenerate the Payload admin import map when admin components change.
- `pnpm generate:all`: regenerate both Payload types and the admin import map.
- `pnpm reset` and `pnpm seed` are destructive database commands. `pnpm seed` runs a fresh migration before loading demo data; run either only when the user explicitly requests destructive database work.

## Architecture and Conventions

- TypeScript is strict. Use the `@/*`, `@/payload-types`, and `@payload-config` aliases instead of long relative paths.
- Follow the existing style: 2-space indentation, double quotes, semicolons, and imports grouped as external, internal, relative, then type-only.
- Prefer Server Components. Add `"use client"` only when browser APIs, state, effects, or interactive event handlers require it.
- Each interactive area has one client boundary. Only a module that a server component imports directly carries `"use client"` (`layout/header-client.tsx`, `shared/lazy.tsx`, `error.tsx`); modules used only inside a boundary do not repeat it and are imported normally (the popup inside `header-client.tsx`; the admin bar is loaded there with `next/dynamic`, since only editors need it). Small controls on every page (menu links, the mobile menu, the theme button in `blocks/layout/theme-toggle.tsx`, the accessibility panel in `layout/accessibility-panel.tsx`) are rendered on the server with a `data-*` hook, and `header-client.tsx` adds their behaviour.
- The block maps live in separate files on purpose: the layout imports only `baseBlocks`, so page-only blocks (forms, galleries, card rows) stay out of the code every page loads. A block the header, footer or popup can hold goes in `baseBlocks`; a page-only block goes in `pageBlocks`.
- Build a page or article address with `getDocPath` in `src/lib/core/utilities.ts` (the home page is `/`); links, the sitemap, `llms.txt`, JSON-LD and redirects all use it.
- The browser gets only the messages its client components translate (`general` and `blocks.form`, picked in `src/lib/providers/intl.tsx`). A client component that translates another namespace needs it added there.
- Editors get draft preview and the admin bar. The admin's live preview (the eye) and its preview button open `/preview`, which checks `PREVIEW_SECRET` and a signed-in user, turns on draft mode and redirects to the page; `/preview/exit` turns it off. In draft mode the DAL reads the latest draft without the cache. `header-client.tsx` asks `/api/users/me` once (on screens wide enough for the bar) and loads `layout/admin-bar.tsx` only for an editor or a preview; that bar also refreshes the page after a save while previewing. The save hooks expire the cache at once (`revalidateTag(tag, { expire: 0 })`), so the published page shows a change on the next visit.
- `/preview/reset` wipes the database and reloads the demo seed, with no sign-in: it exists for the public demo (the `reset-data` page). Never deploy it on a site with real content.
- One component, hook or provider per file, exported with `export default`; small helpers and types it owns sit beside it as named exports. Files that deliberately group several small, equal-weight pieces (`shared/blog-components.tsx`, `shared/elements-ssr.tsx`, `shared/lazy.tsx`, `layout/navigation.tsx`) keep named exports. Payload configs keep the Payload convention of named `const` exports.
- `cn()` only joins class names; it does not resolve Tailwind conflicts. Never pass a class that a component already sets for the same property: give the component a prop instead.
- A heavy client component that only some pages show (forms, carousels) is imported through `src/components/shared/lazy.tsx`, so other pages never download it.
- The selected data-access implementation is exported from `src/lib/core/dal/index.ts`; local Payload queries are currently active, and a REST adapter is retained for headless deployments. Keep consumers dependent on the `DalStatic` interface, update both adapters when the interface changes, and put shared response shaping in helpers such as `dal/archive.ts`.
- Payload collections are registered in `src/payload.config.ts` and re-exported from `src/lib/collections/index.ts`. `Media`, `SeoMedia`, and `GalleryMedia` have different intended uses and generated image sizes; use the matching upload relationship rather than treating them as interchangeable.
- Page-builder blocks require schema registration where the layout field is defined and renderer registration in the matching map for `BlockList`: `pageBlocks` (`blocks/page-blocks.tsx`) or `baseBlocks` (`blocks/base-blocks.ts`, which `pageBlocks` extends). Blog-specific rendering lives in `blog-components.tsx` and `heros/blog-hero.tsx` rather than in the generic page block map.
- Payload content is cached by tag. Schema or mutation changes must preserve the revalidation behavior in `src/lib/collections/hooks.ts`.
- Every cache entry also carries the `all` tag (`AppConst.CACHE_TAG_ALL`). The secret route in `src/app/(frontend)/revalidate` revalidates it to refresh the whole site; keep that number private.
- Locale is selected globally with `NEXT_PUBLIC_LANG`; supported values are `en` and `he`. Keep `src/lib/intl/messages/en.json` and `src/lib/intl/messages/he.json` keys synchronized (the next-intl plugin compiles them at build time), preserve RTL behavior, and route Payload-admin Hebrew label changes through `src/lib/intl/admin.ts` and `admin.he.json`.
- Environment access is centralized in `src/lib/core/config.ts`. Add new variables there and document them in `.env.example`; never commit secrets.
- `src/lib/core/types/payload-types.ts` and `src/app/(payload)/admin/importMap.js` are generated artifacts. The root `payload-types.ts` only re-exports the generated types. Prefer generator commands over manual edits.

## Verification

- Do not run `pnpm typecheck`, `pnpm lint`, `pnpm build`, or equivalent TypeScript, ESLint, or build commands unless the user explicitly asks for that validation.
- Do not run `pnpm check` unless the user explicitly asks; it includes type checking and ESLint and mutates files.
- There is currently no automated test suite. Perform a focused manual check for affected pages and Payload admin behavior when practical.
- In the final response, state which validation commands were skipped because the user did not request them. Report any manual check that could not run because required services or environment variables were unavailable.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
