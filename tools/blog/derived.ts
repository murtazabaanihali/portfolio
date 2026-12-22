import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Article from "../../components/blog/article";
import { xml } from "../../lib/blog/public";
import { articleInfo, parsePost, type Entry } from "../../lib/blog/contract";
import { defaultAuthor, siteUrl } from "../../lib/blog/config";
import { publishedIndex, rss } from "../../lib/blog/discovery";
import { bytes, text, type Storage } from "./storage";

function llms(posts: Entry[]) {
    const clean = (s: string) => s.replace(/[\r\n\[\]<>]/g, " ");
    return `# ${clean(defaultAuthor())}

> Full-stack developer and solo founder. Practical writing on engineering, AI agents, products, and founder decisions.

## Site
- [Portfolio](${siteUrl()}): Background and contact information.
- [Projects](${siteUrl("/projects")}): Selected work.
- [Blog](${siteUrl("/blog")}): Published articles.
- [Published index](${siteUrl("/blog/index.json")}): Versioned metadata and HTML/Markdown links.
- [RSS](${siteUrl("/blog/rss.xml")})
- [Sitemap](${siteUrl("/sitemap.xml")})

## Articles
${posts.map(({ meta: p }) => `- [${clean(p.title)}](${siteUrl("/blog/" + p.slug)}): ${clean(p.description)} [Markdown](${siteUrl("/blog/" + p.slug + "/raw.md")})`).join("\n")}

## Usage
Articles are available as HTML and plain Markdown. Prefer the canonical HTML URL when citing. Dates reflect publication and editorial updates, not verification of every time-sensitive claim. This index includes published articles only.
`;
}

// Only the four newest entries in each category can appear in a related list.
function relatedFor(posts: Entry[]) {
    const newest = new Map<string, Entry[]>();
    for (const entry of posts) {
        const group = newest.get(entry.meta.category) ?? [];
        if (group.length < 4) group.push(entry);
        newest.set(entry.meta.category, group);
    }
    return (entry: Entry) =>
        newest
            .get(entry.meta.category)!
            .filter((p) => p.meta.slug !== entry.meta.slug)
            .slice(0, 3)
            .map(({ meta }) => ({ slug: meta.slug, imageKey: meta.cover.src }));
}

export async function derive(
    storage: Pick<Storage, "get" | "put" | "remove">,
    posts: Entry[],
    previous: Entry[] = [],
    dryRun = false,
) {
    const old = new Map(previous.map((p) => [p.meta.slug, p]));
    const before = relatedFor(previous);
    const after = relatedFor(posts);
    const pending = posts.filter((p) => {
        const prior = old.get(p.meta.slug);
        old.delete(p.meta.slug);
        return (
            !prior ||
            prior.revision !== p.revision ||
            JSON.stringify(before(prior)) !== JSON.stringify(after(p))
        );
    });

    // Bound memory and remote concurrency. Drain outstanding work before unlocking.
    for (let i = 0; i < pending.length; i += 8) {
        const batch = await Promise.allSettled(
            pending.slice(i, i + 8).map(async (entry) => {
                const post = entry.meta;
                const source = await storage.get(entry.key);
                if (!source) throw new Error("Missing " + entry.key);
                const { meta, body } = parsePost(text(source));
                if (meta.slug !== post.slug)
                    throw new Error("Slug mismatch: " + entry.key);
                const details = { ...articleInfo(body), related: after(entry) };
                const html = renderToStaticMarkup(
                    createElement(Article, { post, body, ...details }),
                );
                const payload = bytes(
                    JSON.stringify({ meta: post, key: entry.key, ...details }),
                );
                const prefix = "blog/posts/" + post.slug + "/";
                if (!dryRun) {
                    await storage.put(
                        prefix + "article.html",
                        bytes(html),
                        "text/html; charset=utf-8",
                    );
                    await storage.put(
                        prefix + "meta.json",
                        payload,
                        "application/json",
                    );
                }
            }),
        );
        for (const result of batch)
            if (result.status === "rejected") throw result.reason;
    }
    const sitemap =
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
        posts
            .map(
                ({ meta }) =>
                    `<url><loc>${xml(siteUrl("/blog/" + meta.slug))}</loc><lastmod>${xml(meta.updatedAt!)}</lastmod></url>`,
            )
            .join("") +
        "</urlset>";
    const feeds = [
        ["blog/sitemap.xml", sitemap, "application/xml"],
        [
            "blog/index.json",
            JSON.stringify(publishedIndex(posts)),
            "application/json",
        ],
        ["blog/rss.xml", rss(posts), "application/rss+xml"],
        ["blog/llms.txt", llms(posts), "text/plain"],
    ];
    if (!dryRun) {
        for (const [key, content, type] of feeds)
            await storage.put(key, bytes(content), type + "; charset=utf-8");
        for (const slug of old.keys()) {
            await storage.remove("blog/posts/" + slug + "/meta.json");
            await storage.remove("blog/posts/" + slug + "/article.html");
            await storage.remove("blog/posts/" + slug + "/article.json");
        }
    }
    return { dryRun, articles: pending.length, feeds: feeds.length };
}
