import { useEffect } from "react";
import useSWR, { useSWRConfig } from "swr";
import { defaultApi, type Posts } from "@/lib/api";

export type BlogPostsResult = Posts;
type Filters = {
    page: number;
    category?: string;
    tag?: string;
    search?: string;
};

export function postsKey({ page, category, tag, search }: Filters) {
    const params = new URLSearchParams({ page: String(page) });
    if (category) params.set("category", category);
    if (tag) params.set("tag", tag);
    if (search?.trim()) params.set("q", search.trim().slice(0, 200));
    if (params.size === 1) return "/api/posts?" + params;
    return (import.meta.env.VITE_API_URL || defaultApi) + "/posts?" + params;
}

async function getPosts(url: string): Promise<Posts> {
    const response = await fetch(url, url.includes("&q=") ? { cache: "no-store" } : {});
    if (!response.ok) throw new Error("Could not load articles");
    if (url.startsWith("/api/posts?")) {
        const { posts, ...pagination } = await response.json();
        return { data: posts, ...pagination };
    }
    return response.json();
}

export function useBlogPosts(filters: Filters) {
    const key = postsKey(filters);
    const searching = !!filters.search?.trim();
    const { cache } = useSWRConfig();
    useEffect(() => {
        if (searching) return () => { cache.delete(key); };
    }, [cache, key, searching]);
    return useSWR(key, getPosts, {
        keepPreviousData: true,
        revalidateOnFocus: false,
        revalidateIfStale: searching,
        ...(searching && { dedupingInterval: 0 }),
        shouldRetryOnError: false,
    });
}
