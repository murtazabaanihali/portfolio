"use client";

import { splitMarkdown } from "@/lib/blog/markdown";
import { cdnUrl } from "@/lib/blog/config";
import type { Post, articleInfo } from "@/lib/blog/contract";
import type { BlogQueryParamsDB, getBlogPostsDB } from "@/lib/db/queries";
import { useAppSWR } from "./index";

export type BlogPostsResult = Awaited<ReturnType<typeof getBlogPostsDB>>;
type ArticleMeta = ReturnType<typeof articleInfo> & { meta: Post; key: string; related: { slug: string; imageKey: string }[] };

export function useBlogPosts({ page, category, tag, search }: BlogQueryParamsDB) {
    const params = new URLSearchParams({ page: String(page || 1) });
    if (category) params.set("category", category);
    if (tag) params.set("tag", tag);
    if (search?.trim()) params.set("q", search.trim().slice(0, 200));
    return useAppSWR("/api/posts?" + params, async (url): Promise<BlogPostsResult> => {
        const response = await fetch(url);
        if (!response.ok) throw new Error("Could not load articles");
        return response.json();
    }, { keepPreviousData: true });
}

export function useArticle(slug: string) {
    const prefix = `blog/posts/${slug}/`;
    // Bypass old CDN entries with immutable Markdown and SEO-only metadata.
    return useAppSWR(cdnUrl(prefix + "meta.json?v=3"), async (url) => {
        const [metadata, markdown] = await Promise.all([
            fetch(url),
            fetch(cdnUrl(prefix + "post.md?v=2")),
        ]);
        if (metadata.status === 404) return null;
        if (!metadata.ok) throw new Error("Could not load article metadata");
        const { meta: post, key, toc, minutes, related }: ArticleMeta = await metadata.json();
        const source = key === prefix + "post.md" ? markdown : await fetch(cdnUrl(key));
        if (!source.ok) throw new Error("Could not load article Markdown");
        const { body } = splitMarkdown(await source.text());
        return { post, body, toc, minutes, related };
    }, { revalidateOnReconnect: false });
}
