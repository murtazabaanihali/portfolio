const BYPASS_PATHS = new Set([
    "/projects.json",
    "/blog/index.json",
    "/blog/rss.xml",
    "/llms.txt",
    "/robots.txt",
]);

const STATIC_EXT_RE =
    /\.(?:pdf|xml|json|md|txt|png|jpe?g|webp|avif|gif|svg|ico|woff2?|js|css|map)$/i;

export function normalizePath(pathname: string): string {
    if (pathname.length > 1 && pathname.endsWith("/")) {
        return pathname.replace(/\/+$/, "") || "/";
    }
    return pathname;
}

export function cacheKey(pathname: string, search: string): string {
    return normalizePath(pathname) + search;
}

function isEligibleUrl(url: URL): boolean {
    if (url.origin !== location.origin) return false;
    if (BYPASS_PATHS.has(url.pathname)) return false;
    if (url.pathname.startsWith("/api/")) return false;
    if (/^\/sitemap.*\.xml$/.test(url.pathname)) return false;
    if (/^\/blog\/[^/]+\/raw\.md$/.test(url.pathname)) return false;
    if (STATIC_EXT_RE.test(url.pathname)) return false;
    return true;
}

export function isEligibleAnchor(anchor: HTMLAnchorElement): URL | null {
    if (anchor.hasAttribute("download") || anchor.hasAttribute("data-no-spa")) {
        return null;
    }
    if (anchor.target && anchor.target !== "_self") return null;
    const rel = anchor.getAttribute("rel");
    if (rel && /\bexternal\b/i.test(rel)) return null;
    const rawHref = anchor.getAttribute("href");
    if (
        !rawHref ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:")
    ) {
        return null;
    }
    let url: URL;
    try {
        url = new URL(anchor.href, location.href);
    } catch {
        return null;
    }
    return isEligibleUrl(url) ? url : null;
}
