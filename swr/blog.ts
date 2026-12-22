import useSWR from "swr";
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
    return (import.meta.env.VITE_API_URL || defaultApi) + "/posts?" + params;
}

async function getPosts(url: string): Promise<Posts> {
    const response = await fetch(url);
    if (!response.ok) throw new Error("Could not load articles");
    return response.json();
}

export function useBlogPosts(filters: Filters) {
    return useSWR(postsKey(filters), getPosts, {
        keepPreviousData: true,
        revalidateOnFocus: false,
        revalidateIfStale: false,
        shouldRetryOnError: false,
    });
}
