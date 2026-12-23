import { describe, expect, test } from "bun:test";
import { renderArticle } from "../../../worker/article";
import { renderMarkdown } from "../../../worker/markdown";
import type { Post } from "../../../lib/blog/contract";

const samplePost: Post = {
    version: 1,
    title: "Edge Rendering Markdown with Zero Stored HTML",
    slug: "edge-rendering-markdown",
    description:
        "How rendering GFM Markdown at the Cloudflare edge keeps SEO intact without storing article.html in R2.",
    author: "Murtaza Baanihali",
    status: "published",
    category: "engineering",
    tags: ["cloudflare", "markdown"],
    publishedAt: "2026-12-20T10:00:00.000Z",
    updatedAt: "2026-12-22T12:00:00.000Z",
    cover: {
        src: "blog/posts/edge-rendering-markdown/cover.webp",
        alt: "Woodcut print of a printing press roller",
    },
};

describe("worker/markdown", () => {
    test("binds heading IDs from meta.json toc in order", () => {
        const html = renderMarkdown(
            "## First Section\n\n### Deep Dive\n\n#### Minor Detail\n",
            [
                { id: "custom-first-id", title: "First Section", depth: 2 },
                { id: "deep-dive-toc", title: "Deep Dive", depth: 3 },
            ],
        );
        expect(html).toContain(
            '<h2 id="custom-first-id"><a class="heading-anchor" href="#custom-first-id">First Section</a></h2>',
        );
        expect(html).toContain(
            '<h3 id="deep-dive-toc"><a class="heading-anchor" href="#deep-dive-toc">Deep Dive</a></h3>',
        );
        expect(html).toContain('<h4 id="minor-detail">Minor Detail</h4>');
    });

    test("renders fenced code blocks with header, copy hook, and HTML escaping", () => {
        const html = renderMarkdown(
            "```typescript\nconst a = '<script>alert(1)</script>';\n```\n",
        );
        expect(html).toContain('class="code-block"');
        expect(html).toContain('class="code-block-lang">typescript</span>');
        expect(html).toContain("data-copy-code");
        expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
        expect(html).not.toContain("<script>");
    });

    test("wraps GFM tables in scrollable accessible container", () => {
        const html = renderMarkdown(
            "| Option | CPU |\n| --- | ---: |\n| markdown-it | 0.75ms |\n",
        );
        expect(html).toContain(
            '<div class="table-scroll" tabindex="0" role="region" aria-label="Article table"><table>',
        );
        expect(html).toContain("<th>Option</th>");
        expect(html).toContain("<td>markdown-it</td>");
    });

    test("supports GFM task lists without raw HTML", () => {
        const html = renderMarkdown("- [x] Done item\n- [ ] Pending item\n");
        expect(html).toContain('class="contains-task-list"');
        expect(html).toContain('class="task-list-item"');
        expect(html).toContain("disabled checked");
        expect(html).toContain('aria-label="Completed task"');
        expect(html).toContain('aria-label="Incomplete task"');
    });

    test("blocks raw HTML and unsafe link protocols", () => {
        const html = renderMarkdown(
            "<img src=x onerror=alert(1)>\n\n[bad](javascript:alert(1)) [ok](https://example.com) [local](/blog)\n",
        );
        expect(html).not.toContain("<img");
        expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
        expect(html).not.toContain('href="javascript:');
        expect(html).toContain(
            '<a href="https://example.com" target="_blank" rel="noopener noreferrer">ok</a>',
        );
        expect(html).toContain('<a href="/blog">local</a>');
    });

    test("renders images lazily with optional figcaption", () => {
        const html = renderMarkdown(
            '![Plain](https://media-portfolio.dhem.io/a.webp)\n\n![With cap](https://media-portfolio.dhem.io/b.webp "Architecture diagram")\n',
        );
        expect(html).toContain('loading="lazy"');
        expect(html).toContain('<figure class="article-figure">');
        expect(html).toContain("<figcaption>Architecture diagram</figcaption>");
    });
});

describe("worker/article", () => {
    test("emits valid JSON-LD, reading progress bar, share hook, related grid, and navbar-matched width without TOC", () => {
        const html = renderArticle({
            post: samplePost,
            body: "## One\n\nBody paragraph.\n\n## Two\n\nMore text.\n\n## Three\n\nFinal text.\n",
            toc: [
                { id: "one", title: "One", depth: 2 },
                { id: "two", title: "Two", depth: 2 },
                { id: "three", title: "Three", depth: 2 },
            ],
            minutes: 4,
            related: [
                {
                    slug: "related-post-slug",
                    imageKey: "blog/posts/related-post-slug/cover.webp",
                },
            ],
            canonical: "https://dev.dhem.io/blog/edge-rendering-markdown",
            origin: "https://dev.dhem.io",
            media: "https://media-portfolio.dhem.io",
        });

        const ldMatch = html.match(
            /<script type="application\/ld\+json">([\s\S]*?)<\/script>/,
        );
        expect(ldMatch).not.toBeNull();
        const ld = JSON.parse(ldMatch![1]);
        expect(ld["@graph"][0]["@type"]).toBe("BlogPosting");
        expect(ld["@graph"][0].timeRequired).toBe("PT4M");
        expect(ld["@graph"][1]["@type"]).toBe("BreadcrumbList");

        expect(html).toMatch(
            /<div class="[^"]*supports-\[animation-timeline:scroll\(\)\]:animate-reading-progress[^"]*" aria-hidden="true"><\/div>/,
        );
        expect(html).toContain("max-w-4xl px-4");
        expect(html).not.toContain('aria-label="On this page"');
        expect(html).not.toContain("In this article");
        expect(html).not.toContain("data-toc-link=");
        expect(html).toContain('id="one"');
        expect(html).toContain("data-share");
        expect(html).toContain("More in Engineering");
        expect(html).toContain('href="/blog/edge-rendering-markdown/raw.md"');
    });
});
