import { projectsDescription, projectsTitle } from "@/lib/seo";
import type { Project } from "@/lib/api";
import { canonicalOrigin } from "@/lib/blog/config";
import { getImageFullURL } from "@/lib/utils";
import { buildHead, captureHead, type HeadMeta } from "./metadata";
import { cacheKey, normalizePath } from "./links";

const DYNAMIC_TTL_MS = 90_000;
const STATIC_TTL_MS = 10 * 60_000;
const MAX_CACHE_ENTRIES = 40;

type PageKind =
    | "home"
    | "blog"
    | "projects"
    | "project-detail"
    | "article"
    | "policy"
    | "html";

export interface ParsedPage {
    kind: PageKind;
    pathname: string;
    search: string;
    html: string;
    data?: unknown;
    canonical?: string;
    head: HeadMeta;
}

interface CacheEntry {
    page: ParsedPage;
    expiresAt: number;
}

const pageCache = new Map<string, CacheEntry>();
let projectCatalogCache: { data: Project[]; expiresAt: number } | null = null;
const projectBySlugCache = new Map<
    string,
    { data: Project; expiresAt: number }
>();

function isDynamicRoute(pathname: string): boolean {
    return (
        pathname === "/blog" ||
        pathname === "/projects" ||
        /^\/projects\/[^/]+$/.test(pathname)
    );
}

function detectKind(pathname: string, doc: Document): PageKind {
    if (doc.getElementById("page-data")) {
        if (pathname === "/blog") return "blog";
        if (pathname === "/projects") return "projects";
        return "project-detail";
    }
    const content = doc.getElementById("content");
    if (content?.querySelector("[data-share]")) return "article";
    if (doc.getElementById("policy-toolbar")) return "policy";
    if (pathname === "/") return "home";
    return "html";
}

function cacheProjectData(kind: PageKind, data: unknown) {
    const expiresAt = Date.now() + DYNAMIC_TTL_MS;
    if (kind === "projects" && Array.isArray(data)) {
        const catalog = data as Project[];
        projectCatalogCache = { data: catalog, expiresAt };
        for (const item of catalog) {
            projectBySlugCache.set(item.slug, { data: item, expiresAt });
        }
    } else if (kind === "project-detail" && data && typeof data === "object") {
        const project = data as Project;
        if (project.slug) {
            projectBySlugCache.set(project.slug, { data: project, expiresAt });
        }
    }
}

export function storePageInCache(page: ParsedPage) {
    if (new URLSearchParams(page.search).has("q")) return;
    const key = cacheKey(page.pathname, page.search);
    if (pageCache.has(key)) pageCache.delete(key);
    const ttl = isDynamicRoute(page.pathname) ? DYNAMIC_TTL_MS : STATIC_TTL_MS;
    pageCache.set(key, { page, expiresAt: Date.now() + ttl });
    while (pageCache.size > MAX_CACHE_ENTRIES) {
        const oldest = pageCache.keys().next().value;
        if (oldest === undefined) break;
        pageCache.delete(oldest);
    }
}

export function getCachedPage(
    pathname: string,
    search: string,
): ParsedPage | null {
    const key = cacheKey(pathname, search);
    const hit = pageCache.get(key);
    if (hit && hit.expiresAt > Date.now()) {
        // Refresh LRU order
        pageCache.delete(key);
        pageCache.set(key, hit);
        return hit.page;
    }
    if (hit) pageCache.delete(key);

    // Zero-wait reuse of project catalog when jumping between /projects and /projects/:slug
    const now = Date.now();
    const norm = normalizePath(pathname);
    if (
        norm === "/projects" &&
        !search &&
        projectCatalogCache &&
        projectCatalogCache.expiresAt > now
    ) {
        return {
            kind: "projects",
            pathname: "/projects",
            search: "",
            html: "",
            data: projectCatalogCache.data,
            head: buildHead(
                projectsTitle,
                projectsDescription,
                canonicalOrigin + "/projects",
            ),
        };
    }
    const detailMatch = /^\/projects\/([a-zA-Z0-9_-]{1,160})$/.exec(norm);
    if (detailMatch && !search) {
        const entry = projectBySlugCache.get(detailMatch[1]);
        if (entry && entry.expiresAt > now) {
            const p = entry.data;
            const image = getImageFullURL(p.mainImage);
            return {
                kind: "project-detail",
                pathname: norm,
                search: "",
                html: "",
                data: p,
                head: buildHead(
                    p.title,
                    p.shortDescription,
                    canonicalOrigin + norm,
                    image.startsWith("https://") ? image : undefined,
                ),
            };
        }
    }
    return null;
}

export function readPage(url: URL, doc: Document): ParsedPage | null {
    const content = doc.getElementById("content");
    if (!content) return null;

    const pathname = normalizePath(url.pathname);
    const kind = detectKind(pathname, doc);
    const payloadEl = doc.getElementById("page-data");
    const data = payloadEl?.textContent
        ? JSON.parse(payloadEl.textContent)
        : undefined;
    if (data !== undefined) cacheProjectData(kind, data);

    const canonical = doc.querySelector<HTMLLinkElement>(
        'link[rel="canonical"]',
    )?.href;

    return {
        kind,
        pathname,
        search: url.search,
        // React routes render from data, not the server's placeholder markup.
        html:
            kind === "article" || kind === "policy" || kind === "html"
                ? content.innerHTML
                : "",
        data,
        canonical,
        head: captureHead(doc),
    };
}

export async function fetchPage(
    url: URL,
    signal?: AbortSignal,
): Promise<ParsedPage | null> {
    const response = await fetch(url.pathname + url.search, {
        signal,
        headers: { Accept: "text/html" },
    });
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) return null;
    // Leave speculative failures for a real navigation to retry.
    if (!response.ok && !signal) return null;

    const html = await response.text();
    const finalUrl = response.redirected ? new URL(response.url) : url;
    const page = readPage(
        finalUrl,
        new DOMParser().parseFromString(html, "text/html"),
    );
    if (page && response.ok) storePageInCache(page);
    return page;
}
