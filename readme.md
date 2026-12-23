# Murtaza Baanihali — portfolio

Vite, React 19, TypeScript, Tailwind and the existing shadcn/ui components.
Cloudflare serves static assets first. The Worker imports only a built HTML shell
and lightweight routing/metadata code. There is no request-time React SSR,
Markdown parsing, database client, email client or Redis connection in the Worker.

## Develop and verify

Use Bun. Copy `.env.example` to `.env` and set the public contact address.
Keep CLI credentials out of Workers and the public build environment.

- `bun install --frozen-lockfile`
- `bun run build` typechecks the browser, build and Worker, bundles assets, fetches
  public policy Markdown from the media CDN and prerenders static pages.
- `bun run dev` / `bun run preview` builds and runs Wrangler on http://localhost:5173.
  Restart after changing frontend components. Use `.dev.vars.example` for a local API
  override; set the same VITE_API_URL in .env for the browser bundle.
- `bun run lint`, `bun run blog:test`, `bun run blog:typecheck`.
- Optional: `bun tools/blog/seed-local.ts --yes` replaces the local R2 fixture.
  With preview and the Dhem API running, run `bun tools/blog/smoke-worker.ts`.
  Local preview never falls back to production R2. Use a local Dhem instance to test contact.
- `bun run deploy` builds first; deploy only with operator approval.

## Request paths

- Home, policies, fonts, favicon, robots and hashed assets are static. Policy sources:
  `assets/policies/{privacy-policy,terms-of-service}.md`. Rebuild for policy changes.
- Worker `HTMLRewriter` inserts SEO tags, crawlable links and initial data for
  `/projects`, `/projects/:slug`, and `/blog`. Only interactive post queries use SWR
  (300 ms search debounce). Projects filter locally. Contact posts JSON directly to Dhem.
- Dhem API: `https://api.dhem.io/api/portfolio/v1` — GET /projects, GET /posts
  (page, q, category, tag), POST /contact. Only the small project catalog and
  unfiltered first post page use Dhem Redis (60 s). Search, deep pages and arbitrary
  filters bypass Redis. The Worker caches successful public reads for 24 hours
  at the edge, ignoring utm_* and fbclid. Only unfiltered blog pagination
  (pages 1–9999) is cached with query parameters. Search bypasses edge caching.
  Project edits may take up to 24 hours plus the API TTL to appear.
- Configure BLOG_CACHE_ZONE_ID (dhem.io zone) and BLOG_CACHE_PURGE_TOKEN
  (zone-scoped Cache Purge permission) in the local publishing CLI environment.
  Publish, update, unpublish, delete and derive purge the portfolio-blog tag
  after mirror sync. If missing or unsuccessful, manually purge that tag;
  content may already be written. This does not purge public media files.
- Articles stream publish-time HTML from the existing standalone `portfolio` R2
  bucket via BLOG_CONTENT. The metadata marker gates both HTML and raw Markdown.
  RSS, llms.txt, JSON and the blog sitemap are generated on publication. The sitemap
  index separates them from project URLs. Unpublish is not private storage:
  source files remain on the public media CDN. Use delete for removal and purge
  CDN/edge caches if immediate removal is required.
- Set ANALYTICS_URL and ANALYTICS_WEBSITE_ID at build time for optional Umami.
  No form contents are sent to analytics.

## Cutover checklist (operator only)

1. In `dhem/servers/first-server`, verify the PostgreSQL adoption/runbook and baseline
   before applying anything. The referenced docs/postgres.md was missing during development.
   Have the DB operator enable `pg_trgm` in a schema on the migration search path
   **before** applying `drizzle/0002_portfolio.sql` via the server's guarded workflow.
   Do not use push or the old portfolio migrations. Review and back up both targets.
2. Back up both databases. Run the data copy from the **first-server** root.
   Set PORTFOLIO_SOURCE_DATABASE_URL temporarily to the old portfolio DB using
   a read-only role with SELECT on both public tables and their three sequences.
   DATABASE_URL_DIRECT must identify the Dhem database; apply requires the target
   table/sequence owner. Do not persist the legacy credentials in deployment config.

    ```sh
    bun scripts/portfolio/migrate.ts status
    # Pause project edits, blog publishing and other writes to both sides.
    # Substitute the exact destination printed by status:
    bun scripts/portfolio/migrate.ts apply --confirm=HOST:PORT/DB
    bun scripts/portfolio/migrate.ts status
    ```

    Status is read-only. Apply preserves IDs, order, dates, project arrays and all
    blog rows including drafts. Identical rows are skipped. Conflicts and target-only
    rows block the copy. Both tables and sequence adjustments are verified/committed
    together; source data is never modified. Check for IN SYNC before enabling the
    new publisher. Remove the temporary source URL and keep the old DB for rollback.
    This is a one-time copy, not a bidirectional sync: after cutover, new posts or
    edits are expected to differ. R2 content stays in place.

3. HTTPS Dhem subdomains are allowed by default. Verify shared RESEND_API_KEY and EMAIL_FROM. EMAIL_FROM must be a verified sender that also receives contact messages.
   Ensure the reverse proxy forwards the real client IP. No portfolio R2 credentials on Dhem.
4. In the **local publishing** environment, point DATABASE_URL to Dhem with a
   restricted role (USAGE on portfolio, SELECT/INSERT/UPDATE/DELETE on portfolio.blog_posts,
   required sequence access). Use REDIS_URL for the same Redis DB as Dhem via a
   private network/tunnel, with deletion restricted to `portfolio:v1:posts:latest`.
   Verify the portfolio bucket and CDN. Run `bun run blog derive --dry-run` then
   `bun run blog derive --yes` **before switching the Worker**. This builds HTML and
   feeds and reconciles published rows; absent slugs are marked draft. See
   [blog tooling](tools/blog/README.md). Do not run init on an existing bucket.
5. Release Dhem first, verify the project catalog, post count, search, allowed
   origin and contact delivery. Deploy the portfolio with the BLOG_CONTENT binding
   and public build settings. Remove retired Worker secrets and stale CDN entries.
   Verify sitemap children, article source, 404s and contact. Measure CPU p50/p99
   for cold and warm requests in Workers Analytics; local wall time isn't CPU time.
