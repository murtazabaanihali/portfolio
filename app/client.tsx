import { type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { Navigation } from "@/components/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import type { Posts, Project } from "@/lib/api";
import { canonicalOrigin } from "@/lib/blog/config";
import { getImageFullURL } from "@/lib/utils";
import "./globals.css";
import "@/styles/blog.css";

const DYNAMIC_TTL_MS = 90_000;
const STATIC_TTL_MS = 10 * 60_000;
const MAX_CACHE_ENTRIES = 40;
const PROGRESS_DELAY_MS = 120;

const SEO_SELECTORS = [
    'link[rel="canonical"]',
    'link[rel="alternate"][type="text/markdown"]',
    'meta[name="description"]',
    'meta[name="robots"]',
    'meta[name="author"]',
    'meta[name="twitter:card"]',
    'meta[name="twitter:creator"]',
    'meta[property^="og:"]',
    'meta[property^="article:"]',
].join(", ");

const BYPASS_PATHS = new Set([
    "/projects.json",
    "/blog/index.json",
    "/blog/rss.xml",
    "/llms.txt",
    "/robots.txt",
]);

const STATIC_EXT_RE =
    /\.(?:pdf|xml|json|md|txt|png|jpe?g|webp|avif|gif|svg|ico|woff2?|js|css|map)$/i;

type PageKind =
    | "home"
    | "blog"
    | "projects"
    | "project-detail"
    | "article"
    | "policy"
    | "html";

interface HeadMeta {
    title: string;
    nodes: Array<{ tag: "meta" | "link"; attrs: Array<[string, string]> }>;
}

interface ParsedPage {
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

interface NetworkInformationLike {
    saveData?: boolean;
}

type HistoryState = { scrollY?: number } & Record<string, unknown>;

const navEl = document.getElementById("navigation")!;
const contentEl = document.getElementById("content")!;
contentEl.classList.add("focus:outline-none");

const navRoot = createRoot(navEl);
let contentRoot: Root | null = null;
let subRoots: Root[] = [];
let cleanupFns: Array<() => void> = [];

let currentPathname = location.pathname;
let currentSearch = location.search;
let navToken = 0;
let activeAbort: AbortController | null = null;
let isInitialBoot = true;

const pageCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<ParsedPage | null>>();
let projectCatalogCache: { data: Project[]; expiresAt: number } | null = null;
const projectBySlugCache = new Map<
    string,
    { data: Project; expiresAt: number }
>();

// Subtle top navigation progress bar (only appears if a transition takes > 120ms)
const progressEl = document.createElement("div");
progressEl.className = "spa-progress";
progressEl.setAttribute("aria-hidden", "true");
document.body.appendChild(progressEl);

// Accessible route title announcer for screen readers
const announcerEl = document.createElement("div");
announcerEl.className = "sr-only";
announcerEl.setAttribute("aria-live", "polite");
announcerEl.setAttribute("aria-atomic", "true");
document.body.appendChild(announcerEl);

let progressShowTimer: number | undefined;
let progressHideTimer: number | undefined;
let progressTrickleTimer: number | undefined;

function startProgress() {
    window.clearTimeout(progressShowTimer);
    window.clearTimeout(progressHideTimer);
    window.clearTimeout(progressTrickleTimer);
    progressShowTimer = window.setTimeout(() => {
        progressEl.style.transform = "scaleX(0.28)";
        progressEl.dataset.state = "loading";
        progressTrickleTimer = window.setTimeout(() => {
            if (progressEl.dataset.state === "loading") {
                progressEl.style.transform = "scaleX(0.68)";
            }
        }, 260);
    }, PROGRESS_DELAY_MS);
}

function finishProgress() {
    window.clearTimeout(progressShowTimer);
    window.clearTimeout(progressTrickleTimer);
    if (progressEl.dataset.state !== "loading") {
        delete progressEl.dataset.state;
        progressEl.style.transform = "scaleX(0)";
        return;
    }
    progressEl.style.transform = "scaleX(1)";
    progressEl.dataset.state = "done";
    progressHideTimer = window.setTimeout(() => {
        delete progressEl.dataset.state;
        progressEl.style.transform = "scaleX(0)";
    }, 340);
}

function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function shouldSkipPrefetch(): boolean {
    const conn = (
        navigator as Navigator & { connection?: NetworkInformationLike }
    ).connection;
    return Boolean(conn?.saveData);
}

function renderNav(pathname: string, hash: string, sync = false) {
    const draw = () =>
        navRoot.render(
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                <Navigation pathname={pathname} hash={hash} />
            </ThemeProvider>,
        );
    if (sync) {
        flushSync(draw);
    } else {
        draw();
    }
}

let enterTimer: number | undefined;

function playContentEnter() {
    window.clearTimeout(enterTimer);
    contentEl.classList.remove("spa-entering");
    if (prefersReducedMotion()) return;
    // Force reflow so rapid consecutive navigations restart the enter animation cleanly
    void contentEl.offsetWidth;
    contentEl.classList.add("spa-entering");
    enterTimer = window.setTimeout(() => {
        contentEl.classList.remove("spa-entering");
    }, 280);
}

function normalizePath(pathname: string): string {
    if (pathname.length > 1 && pathname.endsWith("/")) {
        return pathname.replace(/\/+$/, "") || "/";
    }
    return pathname;
}

function cacheKey(pathname: string, search: string): string {
    return normalizePath(pathname) + search;
}

function isDynamicRoute(pathname: string): boolean {
    return (
        pathname === "/blog" ||
        pathname === "/projects" ||
        /^\/projects\/[^/]+$/.test(pathname)
    );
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

function isEligibleAnchor(anchor: HTMLAnchorElement): URL | null {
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

function captureHead(doc: Document): HeadMeta {
    const nodes: HeadMeta["nodes"] = [];
    doc.head.querySelectorAll(SEO_SELECTORS).forEach((el) => {
        const tag = el.tagName.toLowerCase();
        if (tag !== "meta" && tag !== "link") return;
        const attrs: Array<[string, string]> = [];
        for (const attr of Array.from(el.attributes)) {
            attrs.push([attr.name, attr.value]);
        }
        nodes.push({ tag, attrs });
    });
    return { title: doc.title, nodes };
}

function applyHead(meta: HeadMeta) {
    document.title = meta.title;
    document.head.querySelectorAll(SEO_SELECTORS).forEach((el) => el.remove());
    for (const node of meta.nodes) {
        const el = document.createElement(node.tag);
        for (const [name, value] of node.attrs) {
            el.setAttribute(name, value);
        }
        document.head.appendChild(el);
    }
    announcerEl.textContent = meta.title;
}

function buildHead(
    title: string,
    description: string,
    canonical: string,
    image?: string,
): HeadMeta {
    const fullTitle = `${title} | Murtaza Baanihali`;
    const nodes: HeadMeta["nodes"] = [
        {
            tag: "link",
            attrs: [
                ["rel", "canonical"],
                ["href", canonical],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["name", "description"],
                ["content", description],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["name", "robots"],
                ["content", "max-image-preview:large"],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["property", "og:site_name"],
                ["content", "Murtaza Baanihali"],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["property", "og:type"],
                ["content", "website"],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["property", "og:url"],
                ["content", canonical],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["property", "og:title"],
                ["content", fullTitle],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["property", "og:description"],
                ["content", description],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["name", "twitter:card"],
                ["content", "summary_large_image"],
            ],
        },
        {
            tag: "meta",
            attrs: [
                ["name", "twitter:creator"],
                ["content", "@murtazabaanihali"],
            ],
        },
    ];
    if (image) {
        nodes.push({
            tag: "meta",
            attrs: [
                ["property", "og:image"],
                ["content", image],
            ],
        });
    }
    return { title: fullTitle, nodes };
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

function storePageInCache(page: ParsedPage) {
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

function getCachedPage(pathname: string, search: string): ParsedPage | null {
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
                "Projects",
                "Selected web, mobile and AI projects by Murtaza Baanihali.",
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

function parseHtmlDocument(url: URL, htmlText: string): ParsedPage | null {
    const doc = new DOMParser().parseFromString(htmlText, "text/html");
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
        html: content.innerHTML,
        data,
        canonical,
        head: captureHead(doc),
    };
}

async function fetchPage(
    url: URL,
    signal?: AbortSignal,
): Promise<ParsedPage | null> {
    const key = cacheKey(url.pathname, url.search);
    const existing = inFlight.get(key);
    if (existing && !signal) return existing;

    const task = (async () => {
        const response = await fetch(url.pathname + url.search, {
            signal,
            headers: { Accept: "text/html" },
        });
        const contentType = response.headers.get("content-type") ?? "";
        if (!contentType.includes("text/html")) return null;
        // Do not cache 404/5xx error pages so retries recover cleanly.
        const htmlText = await response.text();
        const finalUrl = response.redirected
            ? new URL(response.url, location.origin)
            : url;
        const parsed = parseHtmlDocument(finalUrl, htmlText);
        if (parsed && response.ok) storePageInCache(parsed);
        return parsed;
    })().finally(() => {
        if (!signal || inFlight.get(key) === task) {
            inFlight.delete(key);
        }
    });

    if (!signal) inFlight.set(key, task);
    return task;
}

function prefetchUrl(url: URL) {
    if (shouldSkipPrefetch()) return;
    if (
        normalizePath(url.pathname) === normalizePath(location.pathname) &&
        url.search === location.search
    ) {
        return;
    }
    if (getCachedPage(url.pathname, url.search)) return;
    void fetchPage(url).catch(() => undefined);
}

function teardownCurrentPage() {
    for (const fn of cleanupFns) fn();
    cleanupFns = [];
    for (const root of subRoots) root.unmount();
    subRoots = [];
}

function attachArticleCopyHandler() {
    const controller = new AbortController();
    contentEl.addEventListener(
        "click",
        async (event) => {
            const target = (
                event.target as Element | null
            )?.closest<HTMLButtonElement>("[data-copy-code]");
            if (!target) return;
            const code = target
                .closest(".code-block")
                ?.querySelector("pre code")?.textContent;
            if (!code) return;
            try {
                await navigator.clipboard.writeText(code);
                target.textContent = "Copied";
                target.dataset.copied = "true";
                window.setTimeout(() => {
                    target.textContent = "Copy";
                    delete target.dataset.copied;
                }, 1800);
            } catch {
                /* clipboard unavailable — no-op */
            }
        },
        { signal: controller.signal },
    );
    cleanupFns.push(() => controller.abort());
}

async function resolveReactElement(
    page: ParsedPage,
): Promise<ReactNode | null> {
    if (page.kind === "home") {
        const { default: Home } = await import("./home");
        return <Home />;
    }
    if (page.kind === "blog") {
        const { default: Blog } = await import("./blog");
        return <Blog initial={page.data as Posts} />;
    }
    if (page.kind === "projects") {
        const { default: Projects } = await import("@/components/projects");
        return (
            <main className="min-h-screen pt-40 md:pt-52 pb-20">
                <Projects catalog={page.data as Project[]} />
            </main>
        );
    }
    if (page.kind === "project-detail") {
        const { default: ProjectDetail } =
            await import("@/components/project-detail");
        return (
            <main className="min-h-screen pt-24 pb-20">
                <ProjectDetail project={page.data as Project} />
            </main>
        );
    }
    return null;
}

function mountRawIslands(
    page: ParsedPage,
    mods: {
        CopyLink?: typeof import("@/components/blog/copy-link").CopyLink;
        PolicyToolbar?: typeof import("@/components/policies/policy-toolbar").PolicyToolbar;
    },
    hydrate: boolean,
) {
    if (page.kind === "article" && mods.CopyLink) {
        const share = contentEl.querySelector("[data-share]");
        if (share) {
            const url =
                page.canonical ||
                document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
                    ?.href ||
                location.href;
            const shareRoot = createRoot(share);
            shareRoot.render(<mods.CopyLink url={url} />);
            subRoots.push(shareRoot);
        }
        attachArticleCopyHandler();
    } else if (page.kind === "policy" && mods.PolicyToolbar) {
        const toolbar = document.getElementById("policy-toolbar");
        if (toolbar) {
            if (hydrate) {
                subRoots.push(hydrateRoot(toolbar, <mods.PolicyToolbar />));
            } else {
                const toolbarRoot = createRoot(toolbar);
                toolbarRoot.render(<mods.PolicyToolbar />);
                subRoots.push(toolbarRoot);
            }
        }
    }
}

function scrollToHash(hash: string, smooth: boolean): boolean {
    if (!hash || hash === "#") return false;
    const id = decodeURIComponent(hash.slice(1));
    const target = document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({
        behavior: smooth && !prefersReducedMotion() ? "smooth" : "instant",
    });
    return true;
}

function restoreScrollPosition(y: number) {
    window.scrollTo({ top: y, behavior: "instant" });
    // Retry once after next layout frame for newly rendered images/sections
    requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - y) > 4) {
            window.scrollTo({ top: y, behavior: "instant" });
        }
    });
}

function saveCurrentScroll() {
    const state = (history.state ?? {}) as HistoryState;
    if (state.scrollY === window.scrollY) return;
    history.replaceState(
        { ...state, scrollY: window.scrollY },
        "",
        location.href,
    );
}

async function applyPage(
    page: ParsedPage,
    opts: {
        hash: string;
        push: boolean;
        restoreScroll?: number;
        animate: boolean;
    },
) {
    // Preload any dynamic chunks BEFORE starting the View Transition so the
    // transition callback commits synchronously without stalling on imports.
    let reactNode: ReactNode | null = null;
    let CopyLink:
        typeof import("@/components/blog/copy-link").CopyLink | undefined;
    let PolicyToolbar:
        | typeof import("@/components/policies/policy-toolbar").PolicyToolbar
        | undefined;

    if (
        page.kind === "home" ||
        page.kind === "blog" ||
        page.kind === "projects" ||
        page.kind === "project-detail"
    ) {
        reactNode = await resolveReactElement(page);
    } else if (page.kind === "article") {
        ({ CopyLink } = await import("@/components/blog/copy-link"));
    } else if (page.kind === "policy") {
        ({ PolicyToolbar } =
            await import("@/components/policies/policy-toolbar"));
    }

    const commit = () => {
        teardownCurrentPage();
        applyHead(page.head);

        if (reactNode !== null) {
            if (!contentRoot) {
                contentEl.innerHTML = "";
                contentRoot = createRoot(contentEl);
            }
            flushSync(() => {
                contentRoot!.render(reactNode);
            });
        } else {
            if (contentRoot) {
                contentRoot.unmount();
                contentRoot = null;
            }
            contentEl.innerHTML = page.html;
            mountRawIslands(page, { CopyLink, PolicyToolbar }, false);
        }

        currentPathname = page.pathname;
        currentSearch = page.search;
        renderNav(page.pathname, opts.hash, true);

        if (opts.hash) {
            requestAnimationFrame(() => {
                scrollToHash(opts.hash, false);
            });
        } else if (opts.restoreScroll !== undefined) {
            restoreScrollPosition(opts.restoreScroll);
        } else {
            window.scrollTo({ top: 0, behavior: "instant" });
        }
    };

    if (opts.push) {
        saveCurrentScroll();
        history.pushState(
            { scrollY: 0 },
            "",
            page.pathname + page.search + opts.hash,
        );
    }

    commit();
    if (opts.animate) {
        playContentEnter();
    }

    if (opts.push && !opts.hash) {
        contentEl.setAttribute("tabindex", "-1");
        contentEl.focus({ preventScroll: true });
        contentEl.addEventListener(
            "blur",
            () => contentEl.removeAttribute("tabindex"),
            { once: true },
        );
    }
}

async function navigate(
    url: URL,
    opts: { push: boolean; restoreScroll?: number },
) {
    const destPath = normalizePath(url.pathname);
    const destSearch = url.search;
    const destHash = url.hash;

    // Same-page hash or top-of-page click
    if (
        destPath === normalizePath(currentPathname) &&
        destSearch === (opts.push ? location.search : currentSearch)
    ) {
        if (opts.push) {
            saveCurrentScroll();
            const nextHref = destPath + destSearch + destHash;
            if (
                nextHref !==
                location.pathname + location.search + location.hash
            ) {
                history.pushState({ scrollY: window.scrollY }, "", nextHref);
            }
        }
        renderNav(destPath, destHash, true);
        if (destHash) {
            scrollToHash(destHash, true);
        } else if (opts.restoreScroll !== undefined) {
            restoreScrollPosition(opts.restoreScroll);
        } else {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? "instant" : "smooth",
            });
        }
        return;
    }

    // Switching query params while staying on the already-mounted /blog page
    if (destPath === "/blog" && normalizePath(currentPathname) === "/blog") {
        if (opts.push) {
            saveCurrentScroll();
            history.pushState(
                { scrollY: 0 },
                "",
                destPath + destSearch + destHash,
            );
            window.dispatchEvent(new Event("spa:blog-query"));
        }
        currentSearch = destSearch;
        renderNav(destPath, destHash);
        if (opts.restoreScroll !== undefined) {
            restoreScrollPosition(opts.restoreScroll);
        } else {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion() ? "instant" : "smooth",
            });
        }
        return;
    }

    const token = ++navToken;
    activeAbort?.abort();
    activeAbort = null;

    const cached = getCachedPage(destPath, destSearch);
    if (cached) {
        // Start sliding the navbar pill immediately alongside the content swap
        if (!isInitialBoot) renderNav(destPath, destHash, true);
        await applyPage(cached, {
            hash: destHash,
            push: opts.push,
            restoreScroll: opts.restoreScroll,
            animate: !isInitialBoot,
        });
        return;
    }

    const controller = new AbortController();
    activeAbort = controller;
    // Optimistically glide the active navbar pill immediately on click for crisp feedback
    if (opts.push) renderNav(destPath, destHash, true);
    startProgress();

    try {
        const fetched = await fetchPage(url, controller.signal);
        if (token !== navToken) return;
        finishProgress();
        if (!fetched) {
            location.href = url.href;
            return;
        }
        await applyPage(fetched, {
            hash: destHash,
            push: opts.push,
            restoreScroll: opts.restoreScroll,
            animate: true,
        });
    } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
            return;
        }
        finishProgress();
        if (token === navToken) {
            renderNav(currentPathname, location.hash, true);
            location.href = url.href;
        }
    } finally {
        if (activeAbort === controller) activeAbort = null;
    }
}

function setupGlobalListeners() {
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    // Track current scroll offset in history.state so Back/Forward restores accurately
    let scrollRaf = 0;
    window.addEventListener(
        "scroll",
        () => {
            if (scrollRaf) return;
            scrollRaf = requestAnimationFrame(() => {
                scrollRaf = 0;
                saveCurrentScroll();
            });
        },
        { passive: true },
    );
    window.addEventListener("pagehide", saveCurrentScroll);

    // Delegated click handler for all internal links (including static footer & R2 articles)
    document.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }
        const anchor = (
            event.target as Element | null
        )?.closest<HTMLAnchorElement>("a[href]");
        if (!anchor) return;
        const url = isEligibleAnchor(anchor);
        if (!url) return;

        event.preventDefault();
        void navigate(url, { push: true });
    });

    // Hover/focus prefetch for instant clicks
    const onIntent = (event: Event) => {
        const anchor = (
            event.target as Element | null
        )?.closest<HTMLAnchorElement>("a[href]");
        if (!anchor) return;
        const url = isEligibleAnchor(anchor);
        if (url) prefetchUrl(url);
    };
    document.addEventListener("pointerover", onIntent, { passive: true });
    document.addEventListener("focusin", onIntent, { passive: true });

    // Back / Forward navigation
    window.addEventListener("popstate", (event) => {
        const url = new URL(location.href);
        const state = event.state as HistoryState | null;
        const savedY =
            typeof state?.scrollY === "number" ? state.scrollY : undefined;
        void navigate(url, { push: false, restoreScroll: savedY });
    });
}

async function boot() {
    renderNav(currentPathname, location.hash);
    setupGlobalListeners();

    const payload = document.getElementById("page-data");
    const share = contentEl.querySelector("[data-share]");
    const toolbar = document.getElementById("policy-toolbar");

    const initialKind = detectKind(normalizePath(currentPathname), document);
    const initialData = payload?.textContent
        ? JSON.parse(payload.textContent)
        : undefined;
    if (initialData !== undefined) cacheProjectData(initialKind, initialData);

    // Seed cache with the initially loaded document so Back returns instantly
    storePageInCache({
        kind: initialKind,
        pathname: normalizePath(currentPathname),
        search: currentSearch,
        html: contentEl.innerHTML,
        data: initialData,
        canonical: document.querySelector<HTMLLinkElement>(
            'link[rel="canonical"]',
        )?.href,
        head: captureHead(document),
    });

    if (payload) {
        if (currentPathname === "/blog") {
            const { default: Blog } = await import("./blog");
            contentRoot = createRoot(contentEl);
            contentRoot.render(<Blog initial={initialData as Posts} />);
        } else if (currentPathname === "/projects") {
            const { default: Projects } = await import("@/components/projects");
            contentRoot = createRoot(contentEl);
            contentRoot.render(
                <main className="min-h-screen pt-40 md:pt-52 pb-20">
                    <Projects catalog={initialData as Project[]} />
                </main>,
            );
        } else {
            const { default: ProjectDetail } =
                await import("@/components/project-detail");
            contentRoot = createRoot(contentEl);
            contentRoot.render(
                <main className="min-h-screen pt-24 pb-20">
                    <ProjectDetail project={initialData as Project} />
                </main>,
            );
        }
    } else if (share) {
        const { CopyLink } = await import("@/components/blog/copy-link");
        mountRawIslands(
            {
                kind: "article",
                pathname: normalizePath(currentPathname),
                search: currentSearch,
                html: "",
                canonical: document.querySelector<HTMLLinkElement>(
                    'link[rel="canonical"]',
                )?.href,
                head: captureHead(document),
            },
            { CopyLink },
            false,
        );
    } else if (toolbar) {
        const { PolicyToolbar } =
            await import("@/components/policies/policy-toolbar");
        mountRawIslands(
            {
                kind: "policy",
                pathname: normalizePath(currentPathname),
                search: currentSearch,
                html: "",
                head: captureHead(document),
            },
            { PolicyToolbar },
            true,
        );
    } else if (currentPathname === "/") {
        const { default: Home } = await import("./home");
        contentRoot = hydrateRoot(contentEl, <Home />);
    }

    isInitialBoot = false;
}

void boot();
