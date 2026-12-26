import { blogCacheTag, edgeKey } from "./lib/blog/cache";
import type { Posts, Project } from "./lib/api";
import { canonicalOrigin as site } from "./lib/blog/config";
import type { Post } from "./lib/blog/contract";
import { splitMarkdown } from "./lib/blog/markdown";
import { validSlug, xml } from "./lib/blog/public";
import { blogMetadata, metadata, projectsDescription, projectsTitle } from "./lib/seo";
import { renderArticle, type RelatedArticle } from "./worker/article";
import {
    api,
    buildId,
    notFound,
    page,
    response,
    securityHeaders,
    unavailable,
    type Env,
} from "./worker/http";
import type { TocItem } from "./worker/markdown";
import {
    blogSkeleton,
    link,
    projectDetailSkeleton,
    projectsSkeleton,
} from "./worker/skeletons";

const media = "https://media-portfolio.dhem.io";
const redirects = new Map([
    ["/privacy-policy", "/privacy"],
    ["/terms-of-service", "/terms"],
    ["/dhem-logo.png", "/assets/dhem/dhem-logo-1024.png"],
    ["/dhem-logo.svg", "/assets/dhem/dhem-logo-1024.png"],
    ["/dhem-logo-padded.png", "/assets/dhem/dhem-logo-padding.png"],
    ["/dhem-text-logo.svg", "/assets/dhem/dhem-text-logo.svg"],
    ["/dhem-text-logo-dark.svg", "/assets/dhem/dhem-text-logo-dark.svg"],
    ["/favicon-32x32.png", "/assets/dhem/dhem-logo-64.png"],
]);

const feeds = new Map([
    ["/blog/index.json", ["blog/index.json", "application/json"]],
    ["/blog/rss.xml", ["blog/rss.xml", "application/rss+xml"]],
    ["/llms.txt", ["blog/llms.txt", "text/plain"]],
    ["/sitemap-blog.xml", ["blog/sitemap.xml", "application/xml"]],
]);

async function article(url: URL, env: Env, slug: string, raw: boolean) {
    if (!validSlug(slug)) return notFound(url, env);
    const prefix = "blog/posts/" + slug + "/";
    // Unpublish removes meta.json while retaining source Markdown.
    const [marker, source] = await Promise.all([
        env.BLOG_CONTENT.get(prefix + "meta.json"),
        env.BLOG_CONTENT.get(prefix + "post.md"),
    ]);
    if (!marker) return notFound(url, env);
    const {
        meta: post,
        key,
        toc = [],
        minutes = 1,
        related = [],
    } = await marker.json<{
        meta: Post;
        key: string;
        toc?: TocItem[];
        minutes?: number;
        related?: RelatedArticle[];
    }>();
    if (post.status !== "published" || post.slug !== slug)
        return notFound(url, env);
    if (!source || key !== prefix + "post.md") return unavailable();

    const canonical = site + "/blog/" + slug;
    if (raw)
        return response(source.body, "text/markdown", {
            Link: `<${canonical}>; rel="canonical"`,
            "X-Robots-Tag": "noindex, follow",
        });

    const { body } = splitMarkdown(await source.text());
    const head = metadata({
        url: canonical,
        title: post.title,
        description: post.description,
        article: post,
        image: new URL(post.cover.src, media).href,
    });
    const html = renderArticle({
        post,
        body,
        toc,
        minutes,
        related,
        canonical,
        origin: site,
        media,
    });
    return page(head, html);
}

async function blog(url: URL, env: Env) {
    const params = new URLSearchParams();
    for (const key of ["page", "q", "category", "tag"]) {
        const value = url.searchParams.get(key)?.trim();
        if (value) params.set(key, value);
    }
    const result = await api(env, "/posts?" + params);
    if (result.status === 400)
        return new Response("Invalid filters", { status: 400 });
    if (!result.ok) return unavailable(result.status === 429 ? 429 : 503);
    const posts = (await result.json()) as Posts;
    if (url.pathname === "/api/posts") {
        const { data, ...rest } = posts;
        return response(
            JSON.stringify({ posts: data, ...rest }),
            "application/json",
        );
    }
    const filtered = ["q", "category", "tag"].some((key) => params.has(key));
    const meta = blogMetadata(posts.page, filtered, !posts.data.length);
    const { description, noindex } = meta;
    const head = metadata(meta);
    const links = posts.data
        .map((p) => link("/blog/" + p.slug, p.title, p.description))
        .join("");
    const previous = !filtered && posts.page > 1
        ? `<a href="/blog${posts.page === 2 ? "" : "?page=" + (posts.page - 1)}">Newer articles</a> `
        : "";
    const next =
        !filtered && posts.hasMore
            ? `<a href="/blog?page=${posts.page + 1}">Older articles</a>`
            : "";
    const html = page(
        head,
        blogSkeleton(posts, description, filtered, links + previous + next),
        posts,
    );
    if (noindex)
        html.headers.set("X-Robots-Tag", "noindex, follow");
    return html;
}

async function projects(url: URL, env: Env) {
    const result = await api(env, "/projects");
    if (!result.ok) return unavailable(result.status === 429 ? 429 : 503);
    const { data } = (await result.json()) as { data: Project[] };
    const path = url.pathname;
    if (path === "/projects.json")
        return response(JSON.stringify(data), "application/json");
    if (path === "/sitemap-pages.xml") {
        const urls = ["/", "/projects", "/privacy", "/terms", "/blog"].map(
            (p) => `<url><loc>${site + p}</loc></url>`,
        );
        for (const p of data) {
            const date = p.updatedAt ?? p.createdAt;
            urls.push(
                `<url><loc>${site}/projects/${xml(p.slug)}</loc>${date ? "<lastmod>" + xml(date) + "</lastmod>" : ""}</url>`,
            );
        }
        return response(
            `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`,
            "application/xml",
        );
    }
    if (path === "/projects") {
        const head = metadata({
            title: projectsTitle,
            description: projectsDescription,
            url: site + path,
        });
        const links = data
            .map((p) =>
                link("/projects/" + p.slug, p.title, p.shortDescription),
            )
            .join("");
        return page(head, projectsSkeleton(data, links), data);
    }
    const project = data.find((p) => path === "/projects/" + p.slug);
    if (!project) return notFound(url, env);
    const { title, shortDescription, mainImage } = project;
    const image = mainImage.startsWith("https://")
        ? mainImage
        : media + "/portfolio/" + mainImage.replace(/^\//, "");
    const head = metadata({
        title,
        description: shortDescription,
        image,
        url: site + path,
    });
    // Project descriptions are rich text. Escape the text preview; only the
    // browser renders rich markup after sanitizing it.
    const overview = xml(project.description.replace(/<[^>]*>/g, " "));
    return page(head, projectDetailSkeleton(project, image, overview), project);
}

async function route(url: URL, env: Env) {
    const path = url.pathname;
    const redirect = redirects.get(path);
    if (redirect)
        return Response.redirect(
            new URL(redirect, redirect.startsWith("/assets/") ? media : url)
                .href,
            308,
        );
    if (path.endsWith("/") && path !== "/") {
        url.pathname = path.replace(/\/+$/, "") || "/";
        return Response.redirect(url.href, 308);
    }
    const feed = feeds.get(path);
    if (feed) {
        const file = await env.BLOG_CONTENT.get(feed[0]);
        return file ? response(file.body, feed[1]) : unavailable();
    }
    if (path === "/sitemap.xml")
        return response(
            `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<sitemap><loc>${site}/sitemap-pages.xml</loc></sitemap>
<sitemap><loc>${site}/sitemap-blog.xml</loc></sitemap>
</sitemapindex>`,
            "application/xml",
        );
    if (path === "/blog" || path === "/api/posts") return blog(url, env);
    const match = /^\/blog\/([^/]+)(\/raw\.md)?$/.exec(path);
    if (match) return article(url, env, match[1], !!match[2]);
    if (
        path === "/projects" ||
        path === "/projects.json" ||
        path === "/sitemap-pages.xml" ||
        /^\/projects\/[a-zA-Z0-9_-]{1,160}$/.test(path)
    )
        return projects(url, env);
    return notFound(url, env);
}

export default {
    async fetch(request: Request, env: Env, ctx: ExecutionContext) {
        if (!["GET", "HEAD"].includes(request.method)) {
            return new Response("Method not allowed", {
                status: 405,
                headers: { ...securityHeaders, Allow: "GET, HEAD" },
            });
        }
        const url = new URL(request.url);
        const cache = caches.default;
        // Never key the edge cache by arbitrary search terms, cookies or tracking parameters.
        const key = edgeKey(url);
        const cacheKey = key
            ? `${key}${key.includes("?") ? "&" : "?"}__b=${buildId}`
            : null;
        try {
            if (cacheKey) {
                const hit = await cache.match(cacheKey).catch(() => undefined);
                if (hit) return request.method === "HEAD" ? new Response(null, hit) : hit;
            }
            const routed = await route(key ? new URL(key) : url, env);
            const result = new Response(routed.body, routed);
            for (const [name, value] of Object.entries(securityHeaders))
                result.headers.set(name, value);
            if (!key) result.headers.set("Cache-Control", "no-store");
            if (request.method === "HEAD") return new Response(null, result);
            if (cacheKey && result.status === 200) {
                if (feeds.has(url.pathname) || url.pathname === "/api/posts" ||
                    url.pathname === "/blog" || url.pathname.startsWith("/blog/"))
                    result.headers.set("Cache-Tag", blogCacheTag);
                ctx.waitUntil(
                    cache.put(cacheKey, result.clone()).catch(() => undefined),
                );
            }
            return result;
        } catch (error) {
            console.error(
                "Portfolio request failed",
                error instanceof Error ? error.name : "Unknown error",
            );
            return unavailable();
        }
    },
} satisfies ExportedHandler<Env>;
