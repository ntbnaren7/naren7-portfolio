# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

See `AGENTS.md` for repository conventions (coding style, commit format, verification expectations). This file covers what those guidelines don't.

## Commands

- `npm run dev` — Vite dev server on `127.0.0.1` (frontend only; `/api/*` is not served).
- `vercel dev` — frontend plus the `api/` Vercel function together (needed to exercise blog likes locally).
- `npm run typecheck` — `tsc -b` with strict settings, including `noUnusedLocals`/`noUnusedParameters`.
- `npm run build` — typecheck, lint the CSS, then build all pages into `dist/`. There is no test runner.
- `npm run lint:css` — Stylelint (`stylelint.config.mjs`: duplicates, typos, unknown names, empty rules, animations with no keyframes) plus `scripts/unused-css.mjs`, which fails on any class a stylesheet styles but no component, HTML shell, post body or script uses. A class built from a template string (`status-${status}`) counts every class with that prefix as used; classes a library adds itself go in its `fromLibraries` list.
- `npm run style-diff` — draws every page from your working copy and from `main` (or `-- <ref>`) in headless Chrome and lists each element whose computed style differs: all pages, widths 375/767/768/1280, both themes, and the home page with each dialog open (`--widths=`, `--themes=`, `--pages=`, `--no-states` narrow it; `--ignore=--old,--new` leaves out a renamed custom property). It takes a few minutes and exits 1 on any difference. Run it after any CSS change meant to change nothing (a refactor, a move, a cleanup), and read its list after a visual change to see exactly what moved. Needs Google Chrome; images come from your local `public/images/`.
- `npm run format` — Prettier over `src/` and root files.
- Add shadcn components with `npx shadcn@latest add <component-or-registry-url>` (config in `components.json`, aliases under `@/`).

## Architecture

### Multi-page static site

This is not an SPA. Each route is a separate HTML entry with its own React root:

| HTML entry | Script |
| --- | --- |
| `index.html` | `src/main.tsx` → `src/App.tsx` (main portfolio) |
| `projects/index.html` | `src/projects-main.tsx` |
| `hackathons/index.html` | `src/hackathons-main.tsx` |
| `highlights/index.html` | `src/highlights-main.tsx` |
| `blogs/index.html` and `blogs/<slug>/index.html` | `src/blog-main.tsx` |

`vite.config.ts` builds every HTML shell it finds on disk (`pageEntries` in `page-head.ts`), so nothing needs listing there. **Adding a blog post** requires: an entry in `src/data/blog-posts.json`, a body at `src/data/blogs/<slug>.html`, and a `blogs/<slug>/index.html` shell. Optional per-post extras go in `src/data/blog-editorial.ts`, and images in `public/images/blogs/<slug>/`. The site lives at `https://naren7.me` (www redirects to the apex in Vercel's domain settings), so a new post also needs its `<url>` in `public/sitemap.xml`, and its shell needs the canonical/Open Graph/Twitter tags copied from an existing post. Link previews use a designed 1200×630 card: with `npm run dev` running, `npm run og-cards -- <slug>` renders `og-card.jpg` from the post's `cover.webp` (`npm run og-cards` redoes every card, including the home and archive ones in `public/images/og/`). The plain `og.jpg` crop is still used as the hero image in subscription emails.

`blog-main.tsx` works out which post to show from `window.location.pathname`. It loads post bodies as raw HTML through `import.meta.glob` and builds the table of contents from `h2[id]` elements in that HTML. A post is drawn by `src/components/blog/Reader.tsx` (styles in `src/styles/reader.css`) with everything flush left across the full column: tags in pills, an Instrument Serif title and subtitle, the byline, then the cover and the embed cards in the thin silver bezel used around the avatars, the text in SF Pro, `· · ·` ornaments between sections and pull quotes in Instrument Serif italic. Those are the only two typefaces on the page. `prepareBody` sets each heading's `01.` in its own span and italicizes speech quoted in the running text without changing a word; post bodies are never edited for layout. On a post, Escape and the sticky "All blogs" back arrow are the only ways back (`subpage.css`).

### Subpages reuse sections

Archive pages (`/projects/`, `/hackathons/`, `/highlights/`, `/blogs/`) wrap the same section components used on the home page in `PortfolioSubpage`. They usually pass an `archive` prop that hides the section heading and the "View all" link. `PortfolioSubpage` and `App.tsx` share the theme, ⌘K, command menu and resume state through `src/hooks/usePageControls.ts`; change that behaviour there.

### Theme

The theme is `data-theme="light" | "dark"` on `<html>`, persisted in `localStorage` under `portfolio-theme` (wrapped in try/catch). CSS tokens key off `[data-theme]`. Every HTML shell gets a small inline `<head>` script that applies the saved light theme before first paint (from `page-head.ts`, see below), so light-mode visitors don't see a dark flash. Light-mode styling: when a rule hard-codes a colour, add a `:root[data-theme="light"]` override next to it (zinc palette, `rgb(0 0 0 / N%)` borders) rather than relying on tokens alone. Switching theme is a View Transitions crossfade (`src/lib/theme-transition.ts`), instant under `prefers-reduced-motion`.

### Data

Content lives in `src/data/`. `portfolio.ts` is the hub: profile, `sections` (drives the dock and command menu, and must match section element IDs), projects, and experience. It also re-exports `blog-posts.json` as `blogs`.

GitHub activity is fetched live from a public contributions API on page load, and falls back to the `github-activity.json` snapshot if the request fails. Social hover-card data in `socials.ts` is static.

### Icons and assets

`Icon.tsx` renders `<use href="/icons/portfolio-icons.svg#name">`, so new icons need a `<symbol>` added to that sprite. Public assets use lowercase hyphenated names, grouped by section (and by post, project, or event) under `public/images/`. Image-generation prompts live in `assets/prompts/`.

**Images and the resume are not in the repo.** `public/images/`, `public/resume/` and `assets/` are gitignored and exist only locally and in the public Vercel Blob store `naren7-assets` (region bom1). `vercel.json` rewrites `/images/*` and `/resume/*` to the store, so URLs stay the same and `npm run dev` keeps using the local files. After adding or changing an image, run `npm run upload-assets` (needs `BLOB_READ_WRITE_TOKEN` from `vercel env pull`; `-- --check` previews) before deploying, or it will 404 on the live site. A fresh clone has no images.

### Caching

`vercel.json` sets browser caching: hashed `/assets/*` bundles and `/fonts/*` are immutable for a year; `/images/*`, `/icons/*`, and `/favicon.svg` are cached for 7 days. Those files are not content-hashed, so **give a replaced image a new filename** rather than overwriting it, or returning visitors may see the old one for a week. HTML pages, `/resume/*`, and `/api/*` are deliberately left uncached. The GitHub calendar is cached in `localStorage` for an hour (`GitHubActivitySection.tsx`).

### Backend: blog likes

`api/blog-likes.js` is a plain-JS Vercel function that uses `postgres` against Supabase (`portfolio_private.blog_likes`; schema in `supabase/migrations/`). It needs the server-only env var `BLOG_LIKES_DATABASE_URL`, the transaction pooler URI. All API functions run in Singapore (`"regions": ["sin1"]` in `vercel.json`) to sit next to the Supabase database; keep them there, since every like and subscription makes several database round trips. It imports `src/data/blog-posts.json` to whitelist slugs and tracks one like per post per visitor cookie. The client side is `useBlogLikes.ts`, which dedupes concurrent reads.

### Backend: blog reads

`api/blog-reads.js` counts how many people have read each post, the same way likes work: one row per post per visitor cookie in `portfolio_private.blog_reads` (migration `20261218000000_blog_reads.sql`), same `BLOG_LIKES_DATABASE_URL`. `useBlogReads.ts` POSTs once when a post is shown (a prerendered page waits until it's actually viewed) and the byline shows "Read by N people" on its right edge (the like is only at the end of the post). Counts start from a per-post `baseline` in the function: unique visitors from Vercel Web Analytics up to 2026-12-18, when the counter began.

### Backend: blog email subscriptions

Single opt-in subscriptions sent through Resend (installed via the Vercel Marketplace; `RESEND_API_KEY`, sending domain `naren7.me` verified with DNS records in Cloudflare). Emails come from `Naren <blog@naren7.me>` and are drawn like the site (black card; `public/images/email/header-v4.jpg` is one image: the mercury car banner with the framed avatar over its edge and the name with the verified badge beside it, as on the home hero (one image because clients drop negative margins and slices leave seams); a bold SF Pro title (the welcome email's "You're in." is `title-youre-in.png`, since Gmail doesn't load web fonts); the blue key). The new-blog email uses the post cover as its header instead, with the small framed avatar (`avatar-framed.png`) beside the name. Tables `portfolio_private.blog_subscribers` and `blog_notifications` (schema in `supabase/migrations/`) use the same `BLOG_LIKES_DATABASE_URL`. Shared code is in `api/_lib/subscriptions.js` (underscore paths are not deployed as functions).

- `api/blog-subscribe.js`: POST from `BlogSubscribeDialog`. Subscribes the address straight away (no confirmation step) and sends one welcome email (`welcomeEmail`) with the latest blog and a one-click unsubscribe link; an address gets at most one welcome a day, and there are 30 welcomes per hour overall. It always answers `subscribed`, so it never reveals whether an address was already on the list. `confirmation_sent_at` now records when the last welcome went out.
- `api/blog-unsubscribe.js`: GET renders a page with a button and only POST changes state, so mail scanners that pre-open links can't act. It also accepts RFC 8058 one-click POSTs from the `List-Unsubscribe` header. `api/blog-confirm.js` is left from the old double opt-in flow, so confirmation links already sent still work.
- `npm run email-preview` serves both emails at `http://127.0.0.1:5199`, rendered from the templates on every reload. Nothing is sent.
- `api/blog-notify.js`: bearer-protected with `BLOG_NOTIFY_SECRET`, called by `npm run notify -- <slug>` (dry run by default; `--test <email>`; `--send` asks for confirmation). It only accepts slugs in the deployed `blog-posts.json`, and records each send before sending, so nobody gets a post twice. The local secret lives in the gitignored `.env.notify` (not `.env.local`, which `vercel env pull` overwrites).

After publishing a post and deploying it, run `npm run notify -- <slug> --test <your email>`, check the email, then `npm run notify -- <slug> --send`.

### Styling

Styling is mostly hand-written CSS in `src/styles/`, imported by components and entry files. Tailwind v4 (via `@tailwindcss/vite`) and shadcn theme mappings live in `shadcn.css`, and the base reset sits in a layer so utilities can override it. The layout is desktop-first: a centered column of `--column-width: min(824px, 100% - 64px)` with 16px padding (the dock's width; set once in `layout.css`), so the home page and every subpage span exactly the same width on every laptop and desktop.

On desktop the column is a solid panel in the page colour that fades softly into a "desk" around it (`--panel-fade` over `--desk`, the body background). Its side edges are invisible except for a reflection that slides down them as you scroll (`--edge-glint`), and engraved seams between sections (end of `layout.css`).

The home page opens with the hello entry animation (`src/components/intro/HelloIntro.tsx`): greetings in their own scripts and Apple system fonts, once per tab session, skippable, off under reduced motion. Add `?intro` to the URL to replay it.

Moving between pages is a cross-document View Transition (`global.css`): the old page fades out and the new page's content rises in through the reveal (`src/lib/reveal.ts`, after Mohan's `Reveal`; the hidden-until-revealed selector list in `global.css` must match the one in `reveal.ts`). Each HTML head gets an inline script that sets `reveal-ready` and skips a transition that would start before React has rendered, and `speculationrules` that prerender the other pages (plus the page's own way back home) so they open already drawn. These head scripts live once in `page-head.ts`, a small Vite plugin that writes them into every shell at its `<!-- page-head -->` marker; a new shell only needs that marker after `<meta charset>`. Back links on subpages go to `/?return=<section>`: the home page saves its scroll position on `pagehide` and restores it exactly (`src/lib/home-return.ts`), with no intro.

Below 768px, phones get the same design in one narrow column. Each stylesheet ends with its own `/* ---------- Phones (below 768px) ---------- */` block of `@media (max-width: 767px)` rules, right after the rules they change; page-wide phone rules (column width, body type, seams) are at the end of `global.css`, since `layout.css` is pulled in by `@import` at its top. Put a phone change in the phone block of the file that owns the element, so the desktop stays untouched; when markup must differ, render a phone-only twin that is `display: none` on desktop. Check both widths after layout changes.

CSS loads in one order on every page: page-wide styles first (`shadcn.css`, then `global.css` with `layout.css` and `theme-transition.css` pulled in by `@import`, and on subpages `subpage.css`), then each component's own stylesheet as it's imported. Entries import those base styles before any component. Because of that order, a section's rules win ties with the base styles without `:root` prefixes or `!important`; keep `!important` for reduced-motion kill switches and for beating inline sizes. Every stylesheet belongs to the component that imports it (`ProjectsSection` → `projects-archive.css`, `BlogLikeButton` → `blog-like.css`, `Reader` → `reader.css`, and so on), and its light-theme overrides sit beside the rules they change; there is no shared grab-bag file, so a rule goes in the stylesheet of the component that draws the element.
