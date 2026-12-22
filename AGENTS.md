# Murtaza Baanihali Portfolio — Agent Instructions

Vite + React 19 + TypeScript, Cloudflare Workers Static Assets and native HTMLRewriter. Dhem owns the API, PostgreSQL schema, Redis and Resend.

## Commands

Run from the repository root with Bun; never npm or npx.

- Install: `bun install`
- Develop/preview: `bun run dev` or `bun run preview` (build + local Wrangler; see readme.md and .env.example)
- Verify app changes: `bun run lint` and `bun run build` (includes Worker typecheck; fetches public policy Markdown).
- For tools/blog changes also run `bun run blog:test` and `bun run blog:typecheck`. State checks not run.
- For blog posts only: no build/test/typecheck. Follow the review and publish flow in tools/blog/AGENTS.md.
- `bun run deploy` requires explicit operator authorization. Never run migrations, deploys or paid generation without authorization.

## Ownership and constraints

- Stay on the current branch. Do not create or switch branches unless explicitly requested. Do not commit directly to the default branch.
- `@/*` maps to the repo root. Use existing components and shadcn/ui. Match surrounding formatting (4-space portfolio, 2-space blog).
- `app/client.tsx` mounts interactive React. `tools/prerender.tsx` generates static pages and the shell after Vite. Keep React, Markdown, database clients and Node-only code out of `worker.ts` and its imports.
- `lib/api.ts` describes the Dhem API. Backend changes belong in first-server's portfolio namespace following that repo's instructions. Legacy drizzle/ is historical only.
- `lib/blog/` shares the publishing contract. Category changes must match first-server's portfolio enum via an authorized migration.
- `tools/blog/` is local-only. All article changes go through the publishing CLI, never direct R2 or DB edits. Rendered article changes require an authorized derive backfill for existing posts.
- For project context and project-related posts follow tools/blog/AGENTS.md and tools/blog/projects/<project-slug>/README.md.
- Never commit or upload .env or .dev.vars. Keep R2 S3, DB and Redis credentials local to the CLI; the Worker uses BLOG_CONTENT. Never edit generated build/, drizzle/ or .wrangler/ artifacts by hand.
