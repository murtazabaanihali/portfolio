# Murtaza Baanihali Portfolio

Welcome to my personal portfolio repository! This project showcases my skills, experience, and projects as a full stack software developer. It is designed to provide a clean and modern presentation of my work and expertise.

## Features

- Responsive design with a dark theme
- Overview of technical skills across frontend, backend, mobile, cloud, and AI/ML
- Detailed project listings with descriptions and technology tags
- About section highlighting my background and professional approach
- Contact form for easy communication and project inquiries
- Smooth navigation and user-friendly interface

## Technologies Used

- Next JS
- Tailwind CSS
- Shadcn UI
- TypeScript
- Cloudflare Workers, Static Assets and R2

## Cloudflare builds

Use `bun run cf:build` (or `bun run preview`), not a bare OpenNext build.
The build needs database and media CDN access. It stages public HTML, project
JSON, robots and OpenNext assets under `build/worker-assets`. Rebuild and
redeploy after project or policy changes. Policy sources are
`assets/policies/{privacy-policy,terms-of-service}.md` on the media CDN.
Purge stale CDN files before rebuilding. Normal document links avoid RSC
requests for static HTML. The contact form posts to `/api/contact`.

Blog publishing does not require a redeploy. See [blog tooling](tools/blog/README.md).
Search, pagination and filtering use `GET /api/posts` with per-location edge
caching plus Redis. The article page reads small R2 metadata for SEO and
404s; the browser fetches one article JSON from the public media domain.
Use an allowed origin (e.g. localhost:3000) for browser previews.
Set `ANALYTICS_URL` to the public Umami origin and `ANALYTICS_WEBSITE_ID`
at build time. The browser contacts that origin directly.
