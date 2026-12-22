import { after } from "next/server";
import { categories } from "@/lib/blog/config";
import { getBlogPostsDB } from "@/lib/db/queries";
import { withRedisCache } from "@/lib/cache";

export async function GET(request: Request) {
    const params = new URL(request.url).searchParams;
    const page = Number(params.get("page") || 1);
    const category = params.get("category")?.trim() || "all";
    const tag = params.get("tag")?.trim() || "all";
    const search = params.get("q")?.trim().slice(0, 200) || "";
    if (!Number.isSafeInteger(page) || page < 1 || page > 1_000_000 ||
        tag.length > 200 || (category !== "all" && !categories.some(c => c.slug === category))) {
        return Response.json({ error: "Invalid filters" }, { status: 400 });
    }

    const key = "cache:posts:" + JSON.stringify([page, category, tag, search.toLowerCase()]);
    // Cache only normalized public results, never cookies or arbitrary request headers.
    const edge = (globalThis.caches as (CacheStorage & { default?: Cache }) | undefined)?.default;
    const url = new URL("/api/posts", request.url);
    url.searchParams.set("key", key);
    const hit = await edge?.match(url.href).catch(() => undefined);
    if (hit) return hit;

    const result = await withRedisCache(key, search ? 120 : 300, () =>
        getBlogPostsDB({ page, category, tag, search })
    );
    const response = Response.json(result, {
        headers: { "Cache-Control": "public, max-age=30, s-maxage=60, stale-while-revalidate=60" },
    });
    if (edge) {
        const copy = response.clone();
        after(() => edge.put(url.href, copy).catch(() => undefined));
    }
    return response;
}
