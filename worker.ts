import shell from "./build/shell.html";
import { defaultApi, type Posts, type Project } from "./lib/api";
import { canonicalOrigin as site } from "./lib/blog/config";
import type { Post } from "./lib/blog/contract";
import { jsonLd, validSlug, xml } from "./lib/blog/public";
import { metadata } from "./lib/seo";

interface Env {
    ASSETS: Fetcher;
    BLOG_CONTENT: R2Bucket;
    VITE_API_URL?: string;
}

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

function response(
    body: BodyInit,
    type: string,
    headers: Record<string, string> = {},
) {
    return new Response(body, {
        headers: {
            "Content-Type": type + "; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=30",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            ...headers,
        },
    });
}

function page(head: string, body: string | ReadableStream, data?: unknown) {
    return new HTMLRewriter()
        .on("head", {
            element(el) {
                el.append(head, { html: true });
            },
        })
        .on("#content", {
            element(el) {
                el.setInnerContent(body, { html: true });
                if (data)
                    el.after(
                        `<script type="application/json" id="page-data">${jsonLd(data)}</script>`,
                        { html: true },
                    );
            },
        })
        .transform(response(shell, "text/html"));
}

async function notFound(url: URL, env: Env) {
    const asset = await env.ASSETS.fetch(new URL("/404", url));
    return new Response(asset.body, {
        status: 404,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex",
        },
    });
}

function unavailable(status = 503) {
    return new Response("Temporarily unavailable. Please retry.", {
        status,
        headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
}

async function article(url: URL, env: Env, slug: string, raw: boolean) {
    if (!validSlug(slug)) return notFound(url, env);
    const prefix = "blog/posts/" + slug + "/";
    // Unpublish removes the publication marker but may retain source Markdown.
    const marker = await env.BLOG_CONTENT.get(prefix + "meta.json");
    if (!marker) return notFound(url, env);
    const { meta: post, key } = await marker.json<{
        meta: Post;
        key: string;
    }>();
    if (post.status !== "published" || post.slug !== slug)
        return notFound(url, env);

    const canonical = site + "/blog/" + slug;
    if (raw && key !== prefix + "post.md") return unavailable();
    const object = await env.BLOG_CONTENT.get(
        raw ? key : prefix + "article.html",
    );
    if (!object) return unavailable();
    if (raw)
        return response(object.body, "text/markdown", {
            Link: `<${canonical}>; rel="canonical"`,
            "X-Robots-Tag": "noindex, follow",
        });
    const head = metadata({
        url: canonical,
        title: post.title,
        description: post.description,
        article: post,
        image: new URL(post.cover.src, media).href,
    });
    // Only the trusted CLI-rendered, HTML-disabled Markdown artifact is inserted as HTML.
    return page(head, object.body);
}

async function api(env: Env, path: string) {
    return fetch((env.VITE_API_URL || defaultApi) + path, {
        signal: AbortSignal.timeout(8000),
        redirect: "manual",
    });
}

function preview(title: string, description: string, links = "") {
    return `<main class="container max-w-6xl pt-32 pb-20"><h1 class="text-4xl font-bold">${xml(title)}</h1>
        <p class="my-6 text-muted-foreground">${xml(description)}</p>${links}</main>`;
}

function link(path: string, title: string, description: string) {
    return `<article class="py-4"><h2 class="font-serif text-xl"><a href="${xml(path)}">${xml(title)}</a></h2>
        <p class="text-muted-foreground">${xml(description)}</p></article>`;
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
    const canonical =
        site +
        "/blog" +
        (!filtered && posts.page > 1 ? "?page=" + posts.page : "");
    const description =
        "Articles on engineering, building products, and the realities of running software businesses.";
    const head = metadata({
        title: posts.page > 1 ? "Blog – Page " + posts.page : "Blog",
        description,
        url: canonical,
    });
    const links = posts.data
        .map((p) => link("/blog/" + p.slug, p.title, p.description))
        .join("");
    const next =
        !filtered && posts.hasMore
            ? `<a href="/blog?page=${posts.page + 1}">Older articles</a>`
            : "";
    const html = page(
        head,
        preview("Notes from building software.", description, links + next),
        posts,
    );
    if (filtered || (posts.page > 1 && !posts.data.length))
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
        const description =
            "Selected web, mobile and AI projects by Murtaza Baanihali.";
        const head = metadata({
            title: "Projects",
            description,
            url: site + path,
        });
        const links = data
            .map((p) =>
                link("/projects/" + p.slug, p.title, p.shortDescription),
            )
            .join("");
        return page(head, preview("My Projects", description, links), data);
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
    const details = `<img src="${xml(image)}" alt="${xml(title)}" class="w-full aspect-video object-contain">
        <p class="my-6">${overview}</p><p>${xml(project.techStack.join(", "))}</p>`;
    return page(head, preview(title, shortDescription, details), project);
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
                headers: { Allow: "GET, HEAD" },
            });
        }
        const url = new URL(request.url);
        const cache = caches.default;
        // Never key the edge cache by arbitrary search terms, cookies or tracking parameters.
        const cacheable = request.method === "GET" && !url.search;
        try {
            if (cacheable) {
                const hit = await cache.match(url.href).catch(() => undefined);
                if (hit) return hit;
            }
            const result = await route(url, env);
            if (request.method === "HEAD") return new Response(null, result);
            if (cacheable && result.status === 200) {
                ctx.waitUntil(
                    cache.put(url.href, result.clone()).catch(() => undefined),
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
