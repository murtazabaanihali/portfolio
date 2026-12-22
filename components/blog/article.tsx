import type { Post, articleInfo } from "@/lib/blog/contract";
import { jsonLd } from "@/lib/blog/public";
import {
    categories,
    coverUrl,
    defaultAuthor,
    siteUrl,
} from "@/lib/blog/config";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import { ArrowLeft } from "lucide-react";

import { ArticleSocialLinks } from "@/components/blog/article-social-links";
import { CopyLink } from "@/components/blog/copy-link";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { categoryName, formatDate } from "@/lib/blog/format";

type ArticleProps = ReturnType<typeof articleInfo> & {
    post: Post;
    body: string;
    related: { slug: string; imageKey: string }[];
};

export default function Article({
    post: p,
    body,
    toc,
    minutes,
    related,
}: ArticleProps) {
    const url = siteUrl("/blog/" + p.slug);
    const author = {
        "@type": "Person",
        name: p.author,
        ...(p.author === defaultAuthor() ? { url: siteUrl("/#about") } : {}),
    };
    const data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "BlogPosting",
                "@id": url + "#article",
                headline: p.title,
                description: p.description,
                mainEntityOfPage: url,
                url,
                image: coverUrl(p.cover.src),
                author,
                datePublished: p.publishedAt,
                dateModified: p.updatedAt,
                inLanguage: "en",
                articleSection: categories.find((c) => c.slug === p.category)
                    ?.name,
                keywords: p.tags.join(", "),
                isAccessibleForFree: true,
            },
            {
                "@type": "BreadcrumbList",
                itemListElement: [
                    {
                        "@type": "ListItem",
                        position: 1,
                        name: "Home",
                        item: siteUrl(),
                    },
                    {
                        "@type": "ListItem",
                        position: 2,
                        name: "Blog",
                        item: siteUrl("/blog"),
                    },
                    {
                        "@type": "ListItem",
                        position: 3,
                        name: p.title,
                        item: url,
                    },
                ],
            },
        ],
    };
    const initials = p.author
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();
    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
            />
            <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 sm:px-8">
                <article data-article className="min-w-0">
                    <header>
                        <nav
                            aria-label="Breadcrumb"
                            className="text-sm text-muted-foreground"
                        >
                            <a
                                href="/blog"
                                className="inline-flex items-center gap-1.5 transition-colors hover:text-primary"
                            >
                                <ArrowLeft aria-hidden className="size-3.5" />{" "}
                                All articles
                            </a>
                            <span aria-hidden> / </span>
                            <a
                                href={`/blog?category=${p.category}`}
                                className="transition-colors hover:text-primary"
                            >
                                {categoryName(p.category)}
                            </a>
                        </nav>
                        <h1 className="mt-6 font-serif text-[2.1rem] font-bold leading-[1.12] tracking-tight sm:text-[2.6rem]">
                            {p.title}
                        </h1>
                        <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
                            {p.description}
                        </p>
                        <div className="mt-7 border-y border-border py-4 text-sm">
                            <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 sm:grid-cols-[auto_auto_minmax(0,1fr)_auto] sm:items-center sm:gap-x-4 sm:gap-y-0">
                                <Avatar className="row-span-2 size-9 self-start font-mono text-xs font-semibold sm:row-span-1 sm:self-center">
                                    <AvatarFallback className="bg-muted text-muted-foreground">
                                        {initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="col-start-2 row-start-1 min-w-0">
                                    <p className="font-medium leading-5">
                                        {p.author}
                                    </p>
                                    <p className="mt-0.5 text-muted-foreground leading-5">
                                        <time dateTime={p.publishedAt!}>
                                            {formatDate(p.publishedAt!, "long")}
                                        </time>
                                        <span aria-hidden> · </span>
                                        {minutes} min read
                                    </p>
                                </div>
                                <div className="col-start-2 row-start-2 sm:col-start-3 sm:row-start-1 sm:border-l sm:border-border sm:pl-4">
                                    <ArticleSocialLinks author={p.author} />
                                </div>
                                <div className="col-start-3 row-span-2 row-start-1 self-start sm:col-start-4 sm:row-span-1 sm:self-center">
                                    <div data-share>
                                        <CopyLink url={url} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <img
                            src={coverUrl(p.cover.src)}
                            alt={p.cover.alt}
                            width={1200}
                            height={675}
                            fetchPriority="high"
                            className="mt-8 aspect-video w-full rounded-xl object-cover"
                        />
                    </header>

                    {toc.length >= 3 && (
                        <Card className="mt-8">
                            <details className="group">
                                <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium">
                                    In this article
                                </summary>
                                <ol className="space-y-2 px-4 pb-4 text-sm">
                                    {toc.map((h) => (
                                        <li
                                            key={h.id}
                                            className={
                                                h.depth === 3 ? "ml-4" : ""
                                            }
                                        >
                                            <a
                                                href={"#" + h.id}
                                                className="text-muted-foreground hover:text-primary"
                                            >
                                                {h.title}
                                            </a>
                                        </li>
                                    ))}
                                </ol>
                            </details>
                        </Card>
                    )}

                    <div className="blog-prose mt-10">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            rehypePlugins={[rehypeSlug]}
                            skipHtml
                            components={{
                                h2: ({ children, id }) => (
                                    <h2 id={id}>
                                        <a
                                            className="heading-anchor"
                                            href={"#" + id}
                                        >
                                            {children}
                                        </a>
                                    </h2>
                                ),
                                h3: ({ children, id }) => (
                                    <h3 id={id}>
                                        <a
                                            className="heading-anchor"
                                            href={"#" + id}
                                        >
                                            {children}
                                        </a>
                                    </h3>
                                ),
                                img: ({ src, alt }) => {
                                    if (typeof src !== "string") return null;
                                    return (
                                        <img
                                            src={src}
                                            alt={alt || ""}
                                            loading="lazy"
                                            width={1200}
                                            height={675}
                                            className="rounded-lg object-cover"
                                        />
                                    );
                                },
                                table: ({ children }) => (
                                    <div
                                        className="table-scroll"
                                        tabIndex={0}
                                        role="region"
                                        aria-label="Article table"
                                    >
                                        <table>{children}</table>
                                    </div>
                                ),
                            }}
                        >
                            {body}
                        </ReactMarkdown>
                    </div>

                    <footer className="mt-14">
                        {p.updatedAt !== p.publishedAt && (
                            <p className="mb-6 text-sm text-muted-foreground">
                                Updated{" "}
                                <time dateTime={p.updatedAt!}>
                                    {formatDate(p.updatedAt!)}
                                </time>
                            </p>
                        )}
                        {p.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {p.tags.map((tag) => (
                                    <a
                                        key={tag}
                                        href={`/blog?tag=${encodeURIComponent(tag)}`}
                                    >
                                        <Badge
                                            variant="secondary"
                                            className="cursor-pointer hover:bg-secondary/80"
                                        >
                                            #{tag}
                                        </Badge>
                                    </a>
                                ))}
                            </div>
                        )}
                    </footer>
                </article>
            </div>

            {related.length > 0 && (
                <section
                    aria-label="Related articles"
                    className="mx-auto max-w-3xl px-5 pb-24 sm:px-8"
                >
                    <div className="border-t border-border pt-10">
                        <h2 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
                            More in {categoryName(p.category)}
                        </h2>
                        <div className="mt-6 grid gap-8 sm:grid-cols-3">
                            {related.map(({ slug, imageKey }) => (
                                <article key={slug} className="group">
                                    <a href={`/blog/${slug}`} className="block">
                                        <img
                                            src={coverUrl(imageKey)}
                                            alt=""
                                            loading="lazy"
                                            width={400}
                                            height={260}
                                            className="aspect-[3/2] w-full rounded-lg object-cover"
                                        />
                                        <h3 className="mt-3 font-serif font-semibold leading-snug tracking-tight capitalize transition-colors group-hover:text-primary">
                                            {slug.replaceAll("-", " ")}
                                        </h3>
                                    </a>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}
