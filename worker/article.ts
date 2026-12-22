import { categories } from "../lib/blog/config";
import type { Post } from "../lib/blog/contract";
import { categoryName } from "../lib/blog/format";
import { jsonLd, xml } from "../lib/blog/public";
import { renderMarkdown, type TocItem } from "./markdown";

export interface RelatedArticle {
    slug: string;
    imageKey: string;
}

export interface ArticleInput {
    post: Post;
    body: string;
    toc: TocItem[];
    minutes: number;
    related: RelatedArticle[];
    canonical: string;
    origin: string;
    media: string;
    defaultAuthor?: string;
}

const DEFAULT_AUTHOR = "Murtaza Baanihali";

// Hoist Intl.DateTimeFormat once per isolate instead of reallocating per request.
const DATE_FMT_LONG = new Intl.DateTimeFormat("en", {
    dateStyle: "long",
    timeZone: "UTC",
});
const formatDate = (iso: string) => DATE_FMT_LONG.format(new Date(iso));

const SOCIALS = [
    {
        title: "Twitter",
        link: "https://x.com/murtazabanihali",
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-current"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
    },
    {
        title: "Github",
        link: "https://github.com/murtazabaanihali",
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-current"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>',
    },
    {
        title: "Linkedin",
        link: "https://www.linkedin.com/in/murtazabaanihali/",
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-current"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    },
    {
        title: "Instagram",
        link: "https://instagram.com/murtazabaanihali",
        svg: '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>',
    },
] as const;

const ARROW_LEFT =
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>';

const LINK_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/></svg>';

const CHEVRON_DOWN =
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

const CLOCK_ICON =
    '<svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 fill-none stroke-current" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

function resolveMedia(src: string, media: string): string {
    return src.startsWith("https://")
        ? src
        : new URL(src.replace(/^\//, ""), media + "/").href;
}

function renderSocialLinks(author: string): string {
    const items = SOCIALS.map(
        (item) =>
            `<li><a href="${xml(item.link)}" target="_blank" rel="noopener noreferrer" aria-label="${xml(item.title)} (opens in a new tab)" data-umami-event="${xml(item.title)}" class="group/social relative inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-background/60 text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-accent hover:text-foreground hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none motion-reduce:transition-none">${item.svg}<span aria-hidden="true" class="pointer-events-none absolute -top-8 left-1/2 z-20 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-[11px] font-medium text-popover-foreground opacity-0 shadow-md transition-all duration-150 group-focus-visible/social:translate-y-0 group-focus-visible/social:opacity-100 group-hover/social:translate-y-0 group-hover/social:opacity-100 sm:block">${xml(item.title)}</span></a></li>`,
    ).join("");
    return `<ul aria-label="${xml(author)} on social media" class="flex items-center gap-1.5">${items}</ul>`;
}

function renderTocItems(toc: TocItem[]): string {
    return toc
        .map(
            (h) =>
                `<li${h.depth === 3 ? ' class="pl-3.5"' : ""}><a href="#${xml(h.id)}" data-toc-link="${xml(h.id)}" class="toc-link block border-l-2 border-transparent py-1 pl-3 text-[13px] leading-snug text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground">${xml(h.title)}</a></li>`,
        )
        .join("");
}

function formatSlugTitle(slug: string): string {
    return slug.replaceAll("-", " ");
}

export function renderArticle({
    post: p,
    body,
    toc,
    minutes,
    related,
    canonical,
    origin,
    media,
    defaultAuthor = DEFAULT_AUTHOR,
}: ArticleInput): string {
    const cover = resolveMedia(p.cover.src, media);
    const section = categories.find((c) => c.slug === p.category)?.name;
    const catLabel = categoryName(p.category);
    const showToc = toc.length >= 3;
    const updatedDifferent =
        Boolean(p.updatedAt) &&
        p.updatedAt !== p.publishedAt &&
        formatDate(p.updatedAt!) !== formatDate(p.publishedAt!);

    const structuredData = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": canonical + "#article",
                headline: p.title,
                description: p.description,
                mainEntityOfPage: canonical,
                url: canonical,
                image: cover,
                author: {
                    "@type": "Person",
                    name: p.author,
                    ...(p.author === defaultAuthor
                        ? { url: origin + "/#about" }
                        : {}),
                },
                datePublished: p.publishedAt,
                dateModified: p.updatedAt,
                inLanguage: "en",
                articleSection: section,
                keywords: p.tags.join(", "),
                timeRequired: `PT${minutes}M`,
                isAccessibleForFree: true,
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: origin + "/",
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name: "Blog",
                        item: origin + "/blog",
                    },
                    {
                        "@type": "ListItem",
                        position: 3,
                        name: p.title,
                        item: canonical,
                    },
                ],
            },
        ],
    };

    const initials = p.author
        .split(/\s+/)
        .map((w) => w[0] || "")
        .slice(0, 2)
        .join("")
        .toUpperCase();

    const proseHtml = renderMarkdown(body, toc, origin);

    const mobileToc = showToc
        ? `<details class="group mt-8 rounded-xl border border-border/80 bg-card/60 shadow-sm xl:hidden">
            <summary class="flex cursor-pointer select-none list-none items-center justify-between px-4 py-3 text-sm font-medium">
                <span>In this article <span class="ml-1.5 font-normal text-muted-foreground">${toc.length}</span></span>
                ${CHEVRON_DOWN}
            </summary>
            <ol class="space-y-1 border-t border-border/60 px-2 py-3 text-sm">${toc
                .map(
                    (h) =>
                        `<li${h.depth === 3 ? ' class="ml-4"' : ""}><a href="#${xml(h.id)}" class="block rounded-md px-2.5 py-1.5 text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground">${xml(h.title)}</a></li>`,
                )
                .join("")}</ol>
        </details>`
        : "";

    const desktopToc = showToc
        ? `<aside aria-label="On this page" class="hidden xl:block">
            <nav class="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-1">
                <p class="mb-3 pl-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">On this page</p>
                <ol class="space-y-0.5 border-l border-border/60">${renderTocItems(toc)}</ol>
                <a href="#article-top" class="mt-5 inline-flex items-center gap-1.5 pl-3 text-xs text-muted-foreground transition-colors hover:text-foreground">↑ Back to top</a>
            </nav>
        </aside>`
        : "";

    const tagsHtml = p.tags.length
        ? `<div class="flex flex-wrap gap-2">${p.tags
              .map(
                  (tag) =>
                      `<a href="/blog?tag=${encodeURIComponent(tag)}" class="inline-flex items-center rounded-full border border-border/70 bg-secondary/70 px-3 py-1 text-xs font-medium text-secondary-foreground transition-colors hover:border-foreground/25 hover:bg-secondary">#${xml(tag)}</a>`,
              )
              .join("")}</div>`
        : "";

    const updatedHtml = updatedDifferent
        ? `<p class="mb-5 text-xs text-muted-foreground">Last updated <time datetime="${xml(p.updatedAt!)}">${xml(formatDate(p.updatedAt!))}</time></p>`
        : "";

    const relatedHtml = related.length
        ? `<section aria-label="Related articles" class="mx-auto ${showToc ? "max-w-3xl xl:max-w-6xl" : "max-w-3xl"} px-5 pb-24 sm:px-8">
            <div class="border-t border-border pt-12">
                <div class="flex items-center justify-between gap-4">
                    <h2 class="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">More in ${xml(catLabel)}</h2>
                    <a href="/blog?category=${xml(p.category)}" class="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">View all →</a>
                </div>
                <div class="mt-6 grid gap-6 sm:grid-cols-3">${related
                    .map(
                        ({ slug, imageKey }) =>
                            `<article class="group overflow-hidden rounded-xl border border-border/70 bg-card/50 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
                                <a href="/blog/${xml(slug)}" class="block h-full">
                                    <div class="overflow-hidden bg-muted">
                                        <img src="${xml(resolveMedia(imageKey, media))}" alt="" loading="lazy" decoding="async" width="400" height="260" class="aspect-[3/2] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]">
                                    </div>
                                    <div class="p-4">
                                        <h3 class="font-serif text-[1.02rem] font-semibold leading-snug tracking-tight capitalize transition-colors group-hover:text-primary">${xml(formatSlugTitle(slug))}</h3>
                                    </div>
                                </a>
                            </article>`,
                    )
                    .join("")}</div>
            </div>
        </section>`
        : "";

    const containerClass = showToc
        ? "mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-8 xl:grid xl:max-w-6xl xl:grid-cols-[minmax(0,1fr)_230px] xl:items-start xl:gap-12"
        : "mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-8";

    return `<script type="application/ld+json">${jsonLd(structuredData)}</script>
<div class="reading-progress" aria-hidden="true"></div>
<div id="article-top" class="${containerClass}">
    <article data-article class="min-w-0">
        <header>
            <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <a href="/blog" class="inline-flex items-center gap-1.5 transition-colors hover:text-foreground">${ARROW_LEFT}<span>All articles</span></a>
                <span aria-hidden="true" class="text-border">/</span>
                <a href="/blog?category=${xml(p.category)}" class="inline-flex items-center rounded-full border border-border/70 bg-secondary/60 px-2.5 py-0.5 text-xs font-medium text-secondary-foreground transition-colors hover:border-foreground/25 hover:bg-secondary">${xml(catLabel)}</a>
            </nav>

            <h1 class="mt-6 font-serif text-[2.05rem] font-bold leading-[1.12] tracking-tight text-balance sm:text-[2.65rem]">${xml(p.title)}</h1>
            <p class="mt-4 text-[1.08rem] leading-relaxed text-muted-foreground sm:text-lg">${xml(p.description)}</p>

            <div class="mt-7 border-y border-border/80 py-4 text-sm">
                <div class="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2.5 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:gap-y-0">
                    <div aria-hidden="true" class="row-span-2 flex size-10 shrink-0 items-center justify-center rounded-full border border-border/70 bg-muted font-mono text-xs font-semibold text-foreground sm:row-span-1">${xml(initials)}</div>
                    <div class="col-start-2 row-start-1 min-w-0">
                        <p class="font-medium leading-5 text-foreground">${xml(p.author)}</p>
                        <p class="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground sm:text-[13px]">
                            <time datetime="${xml(p.publishedAt!)}">${xml(formatDate(p.publishedAt!))}</time>
                            <span aria-hidden="true">·</span>
                            <span class="inline-flex items-center gap-1">${CLOCK_ICON}${minutes} min read</span>
                        </p>
                    </div>
                    <div class="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1 sm:border-l sm:border-border/80 sm:pl-4">
                        ${renderSocialLinks(p.author)}
                    </div>
                    <div class="col-start-3 row-span-2 row-start-1 self-start sm:col-start-4 sm:row-span-1 sm:self-center">
                        <div data-share>
                            <button type="button" class="inline-flex h-8 items-center justify-center gap-1.5 whitespace-nowrap rounded-md border border-input bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground">${LINK_ICON}Share</button>
                        </div>
                    </div>
                </div>
            </div>

            <figure class="mt-8 overflow-hidden rounded-xl border border-border/60 bg-muted shadow-sm">
                <img src="${xml(cover)}" alt="${xml(p.cover.alt)}" width="1200" height="675" fetchpriority="high" class="aspect-video w-full object-cover">
            </figure>
        </header>

        ${mobileToc}

        <div class="blog-prose mt-10">${proseHtml}</div>

        <footer class="mt-14 border-t border-border/80 pt-8">
            ${updatedHtml}
            ${tagsHtml}
            <div class="mt-8 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
                <a href="/blog" class="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-foreground">${ARROW_LEFT}<span>Back to all articles</span></a>
                <div class="flex items-center gap-4">
                    <a href="/blog/${xml(p.slug)}/raw.md" class="text-xs underline-offset-4 transition-colors hover:text-foreground hover:underline">Raw Markdown</a>
                    <a href="#article-top" class="text-xs transition-colors hover:text-foreground">↑ Back to top</a>
                </div>
            </div>
        </footer>
    </article>
    ${desktopToc}
</div>
${relatedHtml}`;
}
