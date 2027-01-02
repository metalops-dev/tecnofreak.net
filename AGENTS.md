## Working language

- Use English as the working language.

## Pull requests

- Use Conventional Commits format for pull request titles, for example `fix: correct product redirects` or `docs(ci): explain validation`.

<!-- OPENWIKI:START -->

## OpenWiki

This repository has a generated `openwiki/` evidence index. It is optional just-in-time context, not required startup reading.

- Do not enumerate, preload, or search wikis at task start. Use retrieval when the user asks for it, when unfamiliar architecture or dependency behavior materially affects the task, or when source inspection leaves an important uncertainty. Stop once the question is grounded.
- When those conditions apply and OpenWiki retrieval tools are available, use `openwiki_search` for just-in-time context and `openwiki_read` for the relevant complete sections. If search returns `workspace_required`, ask which listed workspace to use and retry with its ID.
- Use `openwiki_list_workspaces` or `openwiki_list_wikis` when workspace membership itself needs to be discovered.
- If the retrieval tools are unavailable, read `openwiki/quickstart.md` and follow its links to the relevant pages.
- Treat source code and tests as authoritative. A brief's unknowns and review items are verification gaps, not automatic requirements.
- Prefer the narrowest quiet validation that proves the changed behavior. Preserve complete failure output.

Use the repository's documented maintenance process to refresh generated pages after source changes. Check its configuration and completed runs before relying on automatic updates. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->

## Agent self-improvement

- Update this file when work reveals a verified, durable repository-specific convention or pitfall that will help future tasks.
- Keep additions concise and grounded in evidence; remove or correct guidance that becomes stale. Do not record secrets, personal data, transient task status, or speculation.
- Keep these updates outside generated sections and separate from unrelated changes when practical. Follow existing safety and approval requirements.

## Performance and memory

Measured context: the Next.js + Payload process sits at ~150-200 MiB idle, but the old uncached article render loaded all 461 published posts (`depth: 1`) plus all 54 products on every request and spiked to ~500 MiB; production is a ~24 GiB VPS shared with ~40 containers, no swap.

- Builds run in CI against a throwaway Postgres. Never add `revalidate`/static prerender to DB-backed routes — build-time HTML ships empty/test content. Keep content pages `force-dynamic` and cache the **data** with `cachedQuery` (`src/utilities/dataCache.ts`, `unstable_cache` + tags, 300 s).
- Wrap expensive Payload reads in `cachedQuery` with a `posts`/`categories`/`tags`/`products` tag. A new collection that feeds cached reads needs a `revalidateCollection` hook with the same tag.
- Bound every query: no `limit: 0` on growing collections (461 posts today); filter and cap (e.g. related 60, products 50). `pagination: false` makes Payload ignore `limit` — never use it on list queries.
- Share taxonomy lookups between `generateMetadata` and the page with `React.cache`.
- Related/affiliate selection is seeded by post id (`seededRandom`) so the same URL renders identical HTML.
- Media: only `thumbnail` and `og` Payload image sizes. Next.js generates the responsive variants from the original.
- Keep draft autosave at 500 ms; 100 ms multiplied version rows in `_posts_v`.
- `/api/health` must not render a page or self-fetch.
- E2E creates content at runtime: `DISABLE_DATA_CACHE=1` is set in CI and the Playwright web server. Unit tests mock `next/cache` in `vitest.setup.ts`.
- CI ships `.next` as a tarball — `upload-artifact` dereferences pnpm symlinks and breaks the standalone runtime.
- Runtime is a Next standalone image (`node server.js`); `payload migrate` runs from the separate `migrate` target / `<repo>-migrate` image.
- When changing query patterns or caching, re-check the metrics before/after: `pg_stat_database.xact_commit` delta per render, container memory from Telegraf/Grafana.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
