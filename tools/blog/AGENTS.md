# Blog Authoring & Publishing Guide for Agents

This guide instructs AI and automated agents on authoring, formatting, illustrating, and publishing blog posts for Murtaza Baanihali's portfolio blog.

---

## 1. Fast Track: Publish in One Command

To publish an article, author your Markdown file (and cover image), then run:

```bash
bun run blog publish ./path/to/post.md --cover ./path/to/cover.png
```

If the Markdown frontmatter references a local cover image (e.g. `cover: { src: "./cover.png" }`), you can omit `--cover`:

```bash
bun run blog publish ./path/to/post.md
```

The publishing tool automatically:

1. Validates strict GFM Markdown and YAML frontmatter.
2. Validates image formats and magic bytes (PNG, WebP, JPEG).
3. Automatically compresses cover and inline images using sharp before uploading to R2 (resizes to max width 1000px, quality 70, converted to WebP for optimal performance).
4. Assigns `publishedAt` and `updatedAt` timestamps if missing.
5. Uploads cover and any inline `./images/` to Cloudflare R2 under `blog/posts/<slug>/`.
6. Rewrites relative inline image URLs to CDN URLs in the published post.
7. Atomically updates `blog/manifest.json` in R2.
8. Generates article HTML, metadata and discovery files. Synchronizes Dhem's `portfolio.blog_posts` when `DATABASE_URL` is configured and invalidates only `portfolio:v1:posts:latest` via `REDIS_URL`. Both URLs are local CLI secrets.
9. After a partial failure, follow the repair workflow in README.md. `derive --yes` now also reconciles the DB from the published manifest; confirm the target and get authorization before running.

### CLI Reference

All commands return clean JSON to stdout:

```bash
# Publish or update a single post (images are automatically compressed to WebP before upload)
bun run blog publish ./my-post/post.md [--cover ./my-post/cover.png]

# Bulk publish multiple posts at once
bun run blog publish ./post1.md ./post2.md ./post3.md

# Optional: compress images offline / standalone before authoring:
bun run blog compress ./image.jpg
bun run blog compress ./my-article/

# Bulk publish an entire directory of posts
bun run blog publish ./my-articles/

# Bulk publish from a batch JSON file
bun run blog publish --batch ./batch.json

# Update an existing published post (title, desc, .md file, cover image, category, tags, cover alt):
bun run blog update my-post-slug --title "Updated Title"
bun run blog update my-post-slug --desc "Updated description"
bun run blog update my-post-slug --file ./updated-post.md
bun run blog update my-post-slug --cover ./new-cover.png --cover-alt "Fresh illustration"
bun run blog update my-post-slug --category ai-agents --tags "agents, workflow"

# Bulk update multiple existing posts from a batch JSON file:
bun run blog update --batch ./update-batch.json
# update-batch.json format: [{ "slug": "my-post", "title": "New Title", "desc": "New description" }]

# List all published posts
bun run blog list

# Unpublish a post (removes from public manifest while keeping files in R2)
bun run blog unpublish my-post-slug --yes

# Permanently delete a post, its files in R2, and its DB record
bun run blog delete my-post-slug --yes

# Migrate legacy R2 blog/objects/ layout to blog/posts/<slug>/
bun run blog migrate --yes
```

---

## 2. Article File Structure & Conventions

Keep each article self-contained in its own directory:

```text
my-article/
├── post.md
├── cover.png (or cover.webp / cover.jpg)
└── images/
    ├── architecture.png
    └── benchmarks.png
```

### Frontmatter Schema

Posts require strict YAML frontmatter without raw HTML or MDX:

```yaml
---
version: 1
title: "Designing a Clean, Reliable Publishing Pipeline"
slug: clean-reliable-publishing-pipeline
description: "A clear, substantive summary of the article (30–320 characters)."
author: Murtaza Baanihali
status: published
category: engineering
tags:
    - architecture
    - developer-experience
publishedAt: null
updatedAt: null
cover:
    src: "./cover.png"
    alt: "Two-color risograph woodcut print of interlocking modular drawers on matte charcoal paper"
---
```

- **`version`**: Always `1`.
- **`title`**: 5–160 characters. Concrete, specific, and informative.
- **`slug`**: Lowercase alphanumeric with hyphens (e.g. `scaling-distributed-systems`). Must be unique.
- **`description`**: 30–320 characters. Plain text summary explaining the practical value.
- **`author`**: Defaults to `"Murtaza Baanihali"`.
- **`status`**: `"published"`.
- **`category`**: Must match one of the configured categories:
    - `engineering` — Architecture, implementation details, and maintainable software.
    - `building-products` — From idea to useful product: scope, iteration, and shipping.
    - `founder-notes` — Practical notes on decisions and trade-offs as a solo founder.
    - `ai-agents` — AI models, practical uses, integrations, and agent workflows.
    - `ai-news` — Model announcements, releases, and developments.
    - `marketing-growth` — Audience building, positioning, distribution, and growth.
    - `business-ecommerce` — Online business, economics, and real-world trade-offs.
    - `technology` — Technology news, tools, trends, and impact.
    - `perspectives` — Opinions, observations, and ideas across general topics.
    - `developer-experience` — Tools, APIs, SDKs, and developer workflows.
    - `cloud-performance` — Deploying, measuring, and operating reliable cloud systems.
    - `design-accessibility` — Thoughtful interfaces and accessible web design.
- **`tags`**: 1–12 lowercase hyphenated strings.
- **`publishedAt` / `updatedAt`**: Set to `null` on new posts (assigned automatically at publish time) or retain existing ISO strings when editing.
- **`cover`**:
    - `src`: Relative path `./cover.png` (or `.jpg`, `.jpeg`, `.webp`), or an existing HTTPS / managed key.
    - `alt`: 5–300 characters. Descriptive alt text representing the visual subject.

### Inline Images

Reference local inline images using `./images/<filename>.<ext>`:

```markdown
Here is the system boundary:

![Modular system architecture](./images/architecture.png)
```

- Images must reside in a flat `./images/` directory beside `post.md`.
- Formats: PNG, WebP, or JPEG (no SVG, no symlinks, max 10MB each, max 50 images total).
- The publisher uploads them to `blog/posts/<slug>/images/<filename>` and rewrites URLs automatically.

---

## 3. Visual Direction & Cover Generation Pipeline

Every article must have an impressive, high-quality, professional cover image. Content will be provided externally by the working agent.

### ⛔ What Is Strictly Forbidden (AI Slop, Bright Stickers & Sci-Fi Clichés)

Do **NOT** generate or accept:

- **No bright white / cream paper backgrounds**: Never use off-white cardstock, raw linen, ivory paper, or bright pastel grounds — they render like harsh white stickers pasted onto the blog's dark `#09090b` cards.
- **No glowing neon / cyberpunk**: No neon blues, purples, Tron grids, floating digital particles, matrix green rain, or glowing wires.
- **No sci-fi tropes**: No robot hands touching holograms, glowing cyborg brains in glass spheres, floating VR headsets, or laser circuits.
- **No generic AI bloat**: No glossy 3D plastic spheres, floating abstract cubes, corporate stock vector people with oversized limbs, or fake UI screenshots with unreadable gibberish text.
- **No cluttered wide scenes or sterile CAD wireframes**: Avoid multi-object landscapes, tiny busy details, or generic compasses/blueprints that turn muddy when cropped to a `64×64` or `96×96` square thumbnail.

### Unified Cover Style: Obsidian Printshop (Dark Risograph & Linocut)

Every cover uses **one cohesive dark-native publication aesthetic** inspired by _Stripe Press Dark Edition_, _Anthropic Research_, and _Criterion Collection_ slipcases: a bold, tactile 2-color spot-ink woodcut/risograph emblem printed on deep matte charcoal-obsidian paper (`#111114`).

#### Mandatory Composition & Aspect Ratio Rules

- **1:1 Center-Safe Emblem**: The blog listing (`PostRow`) crops covers to `1:1` (`64×64` / `96×96`), related posts use `3:2`, the featured card uses `~16:10`, and the article page shows the full `16:9`. Place **one strong, unmistakable graphic emblem inside the center 55% square** so it reads cleanly at `64px`, and keep the left and right edges as quiet, dark textured negative space.
- **Zero Text / Lettering**: No titles, labels, badges, or fake typography anywhere in the artwork.

#### Prompt Formula

```text
Dark-mode editorial book cover illustration, 2-color risograph and woodblock linocut print on deep matte charcoal-obsidian paper (#111114). Centered bold graphic emblem of [single sharp physical or mechanical metaphor], printed exclusively in warm bone-ivory (#EDE8DD) and [category mineral accent ink] with tactile stipple halftone grain and subtle ink misregistration. Strong centered silhouette occupying the middle 1:1 square with quiet dark empty margins on left and right. Editorial minimalism, no glowing effects, no neon, no text, no letters, no numbers, 16:9 aspect ratio.
```

#### Category Mineral Accent Ink Map

Keep the entire `/blog` feed visually unified by pairing warm bone-ivory (`#EDE8DD`) primary ink with **one muted mineral accent ink** based on the post's `category`:

| Category                                    | Accent Ink       | Hex       |
| ------------------------------------------- | ---------------- | --------- |
| `engineering`, `developer-experience`       | Slate Cobalt     | `#5C82A8` |
| `cloud-performance`, `technology`           | Burnt Terracotta | `#D46542` |
| `ai-agents`, `ai-news`                      | Warm Ochre       | `#D19A4A` |
| `building-products`, `design-accessibility` | Muted Vermilion  | `#C85A3A` |
| `founder-notes`, `perspectives`             | Sage Olive       | `#7B9A84` |
| `marketing-growth`, `business-ecommerce`    | Antique Copper   | `#B87B4C` |

#### Concrete Metaphor Examples

- **API Pentesting / Security (`cloud-performance`)**: An intricate concentric mechanical vault dial probed by a single delicate caliper needle, printed in bone-ivory and burnt terracotta (`#D46542`) on matte charcoal-obsidian paper.
- **Modular Publishing Pipeline (`engineering`)**: Precision interlocking archival filing drawers sliding open to reveal crisp folded folios, printed in bone-ivory and slate cobalt (`#5C82A8`) on matte charcoal-obsidian paper.
- **Agent Orchestration (`ai-agents`)**: A weighted brass balance beam connecting two interlocking clockwork escapements, printed in bone-ivory and warm ochre (`#D19A4A`) on matte charcoal-obsidian paper.
- **Solo Founder Trade-Offs (`founder-notes`)**: A quiet carved stone plumb bob suspended cleanly above a notched wooden gauge, printed in bone-ivory and sage olive (`#7B9A84`) on matte charcoal-obsidian paper.

---

### Automated Cover Generation & Cropping Pipeline

**Preferred (fast, reliable, no watermarks):** Use the built-in `generate_image` tool (`gemini-3.1-flash-image`, `aspectRatio: "16:9"`, saved under `.pi/generated-images/`) when available. Clean up `.pi/generated-images/` after publishing.

**Fallback (Pollinations.ai FLUX.1 Schnell):** Uses `POLLINATIONS_API_KEY` in `.env`. Because `gen.pollinations.ai` can stall or rate-limit on `POST /v1/images/generations`:

- Keep the request body minimal for `black-forest-labs/flux.1-schnell`: pass only `{ model, prompt, size: "1024x576" }`. Do **not** pass `quality` or `output_format` (per the Pollinations OpenAPI spec, those belong to other models and can stall `flux.1-schnell`).
- Generate covers **sequentially** (e.g. a `for...of` loop) rather than firing parallel `Promise.all` requests, and always set an explicit `timeout` on the `bash` tool.
- Wrap `fetch` + `res.json()` in a `Promise.race` / `AbortController` timeout (e.g. 45s) and check `res.ok` so stalled requests fail fast.
- **Avoid `sharp` PNG/file-path deadlocks in Bun:** In Bun, `sharp(filePath)` and `.png().toBuffer()` can deadlock libvips worker threads—especially in the same process after `fetch`. Either run the `sharp` crop step in `node`, or pass an in-memory `Buffer` to `sharp(rawBuf)...webp().toBuffer()` (never `.png()` or file paths in Bun).
- Visually inspect every generated cover with `read` before publishing to reject bright/cream background blocks, stray numerals/text, or off-center emblems.

Raw generated images from FLUX are `1024x576` (returned as JPEG in `data[0].b64_json`). To remove any corner watermarks or signatures while preserving exact 16:9 aspect ratio, fetch sequentially with Bun/curl and crop with `sharp` in `node` (or `.webp()` from a `Buffer`):

```typescript
// Step 1: Fetch 1024x576 sequentially via FLUX.1 Schnell (keep payload minimal)
const key = process.env.POLLINATIONS_API_KEY;
const res = await fetch("https://gen.pollinations.ai/v1/images/generations", {
    method: "POST",
    headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        model: "black-forest-labs/flux.1-schnell",
        prompt: promptText,
        size: "1024x576",
    }),
    signal: AbortSignal.timeout(45_000),
});

if (!res.ok) {
    throw new Error(
        `Image generation failed: ${res.status} ${await res.text()}`,
    );
}

const data = await res.json();
await Bun.write(
    "./cover-raw.jpg",
    Buffer.from(data.data[0].b64_json, "base64"),
);

// Step 2: Crop to 896x504 (exact 16:9) in Node (avoids Bun libvips PNG/file-path hangs)
// node -e 'require("sharp")("./cover-raw.jpg").extract({ left: 48, top: 24, width: 896, height: 504 }).png().toFile("./cover.png")'

// Step 3: Visually inspect ./cover.png, then publish or update:
// bun run blog update <slug> --cover ./cover.png --cover-alt "<alt>"
```

---

## 4. Reusable Project Context

- **Build context**: For “Build context for `<project-name>` in this blog,” use the facts and links from the prompt and any supplied references. Reuse the existing slug, or create a lowercase kebab-case slug under `tools/blog/projects/`. Read any existing files first and update them in place; merge new facts rather than appending duplicates. Ask only if a missing or conflicting detail materially changes the brief. This request alone does not draft or publish a post.
- **Keep it small**: Start with [`projects/README.md`](projects/README.md). Capture what the project does and for whom, notable shipped features, relevant stack or architecture decisions, useful trade-offs or workflows, and source links. Leave out empty sections, generic pitches, and implementation inventories. Add a short topic-specific file (e.g. `architecture.md`) only when it earns its own page; link it from the project README.
- **Draft with it**: Before outlining a project-related post, read `projects/<project-slug>/README.md` and only the linked notes relevant to the angle. Use the editorial brief (`blog-context.md`, or `blog-context.example.md` if absent) for voice and product fit; maintain project-specific facts in the project folder. If sources disagree, flag the conflict and verify or omit the claim. If no project folder exists, rely on supplied or verified sources, not assumptions. Do not load unrelated project notes or force product mentions.
- **Separate evidence from ideas**: Attribute owner-supplied facts and record source links when available. Label planned features and possible article angles; do not present them as shipped or tested. Recheck time-sensitive details (pricing, integrations, availability) before publication. Store only public-safe summaries: no credentials, customer data, or private source dumps. These files are authoring references, not publish inputs or attachments.

## 5. Writing Quality & Editorial Standards

- **Finished Reader-Facing Prose**: Write complete, well-reasoned articles. Avoid outlines, questionnaires, placeholders, or corporate filler.
- **Natural, Variable Length**: Vary length and structure organically to fit the subject—never force posts in a batch into the same word count or identical heading/table template. Concise news takes, sharp single-point opinions, or focused tips can be short (~350–600 words); standard analyses can sit around ~700–1,000 words; deep technical guides, worked examples, or architectural breakdowns can run 1,200–2,000+ words when the substance earns it. Stop when the point is made—never pad a short topic or artificially compress a deep one.
- **Engaging Voice**: Direct, conversational, and specific. Open with the substantive news, central argument, or tension—do not start with generic "In today's fast-paced digital world" openings.
- **Accurate Claims**: Do not invent benchmarks, customer quotes, or test results. Explain principles with concrete, supported examples.
- **Clean Markdown**: Use standard GFM headings (`##`, `###`), tables, fenced code blocks, and blockquotes. Never use `<h1>` in the body (the page renders the title).
