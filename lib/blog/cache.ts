export const blogCacheTag = "portfolio-blog";

export function edgeKey(url: URL): string | null {
    const key = new URL(url.href);
    for (const name of [...key.searchParams.keys()]) {
        if (/^(utm_.*|fbclid)$/i.test(name)) key.searchParams.delete(name);
    }
    if (!key.search) return key.href;
    if (key.pathname !== "/blog" && key.pathname !== "/api/posts") return null;
    const page = key.searchParams.get("page");
    if (key.searchParams.size !== 1 || !page || !/^[1-9]\d{0,3}$/.test(page))
        return null;
    key.search = page === "1" ? "" : "?page=" + page;
    return key.href;
}
