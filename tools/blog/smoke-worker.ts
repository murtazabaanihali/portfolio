/**
 * Smoke test for Cloudflare Worker blog rendering and endpoints.
 * Run after seed-local.ts and Wrangler preview.
 * Validates metadata, raw Markdown, static pages and draft exclusion.
 */

const base = process.argv[2] || "http://localhost:5173";

if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname)) {
    throw new Error("Smoke test is local-only");
}

const paths = [
    "/",
    "/projects",
    "/privacy",
    "/terms",
    "/blog",
    "/blog?category=ai-agents",
    "/blog?q=dependable",
    "/blog/local-preview-fixture",
    "/blog/local-preview-fixture/raw.md",
    "/blog/index.json",
    "/blog/rss.xml",
    "/llms.txt",
    "/robots.txt",
    "/sitemap.xml",
    "/sitemap-blog.xml",
    "/sitemap-pages.xml",
    "/blog/local-hidden-draft",
    "/blog/local-hidden-draft/raw.md",
];

let failures = 0;

for (const path of paths) {
    const response = await fetch(base + path, {
        headers: { "User-Agent": "Googlebot" },
    });
    const body = await response.text();
    const expected = path.startsWith("/blog/local-hidden-draft") ? 404 : 200;
    const errors: string[] = [];

    if (response.status !== expected) {
        errors.push("status " + response.status + " expected " + expected);
    }

    if (
        path.startsWith("/blog") &&
        !path.startsWith("/blog/local-hidden-draft") &&
        response.headers.get("cache-control")?.includes("no-store")
    ) {
        errors.push("unexpected no-store (should be cached)");
    }

    if (
        [
            "/blog/index.json",
            "/blog/rss.xml",
            "/llms.txt",
            "/sitemap.xml",
            "/sitemap-blog.xml",
            "/blog",
        ].includes(path) &&
        body.includes("HIDDEN_DRAFT_MARKER")
    ) {
        errors.push("draft leaked");
    }

    if (
        path === "/sitemap-blog.xml" &&
        !body.includes("/blog/local-preview-fixture")
    ) {
        errors.push("missing sitemap article");
    }

    if (path === "/blog/local-preview-fixture") {
        for (const marker of [
            "WORKER_RAW_ARTICLE_MARKER",
            "application/ld+json",
            'rel="canonical"',
            'property="og:type" content="article"',
        ]) {
            if (!body.includes(marker)) {
                errors.push("missing " + marker);
            }
        }
    }

    if (
        expected === 200 &&
        path.endsWith("/raw.md") &&
        !body.includes("WORKER_RAW_ARTICLE_MARKER")
    ) {
        errors.push("raw article missing");
    }

    if (
        expected === 200 &&
        path.endsWith("/raw.md") &&
        !response.headers.get("link")?.includes('rel="canonical"')
    ) {
        errors.push("raw canonical missing");
    }

    if (errors.length) {
        failures++;
    }

    console.log(
        JSON.stringify({
            path,
            status: response.status,
            type: response.headers.get("content-type"),
            cache: response.headers.get("cache-control"),
            errors,
        }),
    );
}

if (failures) {
    process.exitCode = 1;
}
