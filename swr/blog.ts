"use client";

import { cdnUrl } from "@/lib/blog/config";
import type { Post, articleInfo } from "@/lib/blog/contract";
import type { BlogQueryParamsDB, getBlogPostsDB } from "@/lib/db/queries";
import { useAppSWR } from "./index";

export type BlogPostsResult = Awaited<ReturnType<typeof getBlogPostsDB>>;
type Article = ReturnType<typeof articleInfo> & { post: Post; body: string; related: Post[] };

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
    return useAppSWR(cdnUrl(`blog/posts/${slug}/article.json`), async (url): Promise<Article | null> => {
        const response = await fetch(url);
        if (response.status === 404) return null;
        if (!response.ok) throw new Error("Could not load article");
        return response.json();
    }, { revalidateOnReconnect: false });
}
