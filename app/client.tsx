import { type ReactNode } from "react";
import { flushSync } from "react-dom";
import { createRoot, hydrateRoot, type Root } from "react-dom/client";
import { Navigation } from "@/components/navigation";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/theme-provider";
import type { Posts, Project } from "@/lib/api";
import { pageBody, siteWidth } from "@/lib/layout-classes";
import { isEligibleAnchor, normalizePath } from "./navigation/links";
import { applyHead } from "./navigation/metadata";
import {
    getCachedPage,
    readPage,
    storePageInCache,
    type ParsedPage,
} from "./navigation/pages";
import { loadPage, setupPrefetch } from "./navigation/prefetch";
import { finishProgress, startProgress } from "./navigation/progress";
import {
    prefersReducedMotion,
    restoreScrollPosition,
    saveCurrentScroll,
    scrollToHash,
    trackScroll,
    type HistoryState,
} from "./navigation/scroll";
import "./globals.css";

const ENTER_CLASS = "motion-safe:animate-page-enter";

const navEl = document.getElementById("navigation")!;
const contentEl = document.getElementById("content")!;

const navRoot = createRoot(navEl);
let contentRoot: Root | null = null;
let subRoots: Root[] = [];
let cleanupFns: Array<() => void> = [];

let currentPathname = location.pathname;
let currentSearch = location.search;
let navToken = 0;
let activeAbort: AbortController | null = null;
let isInitialBoot = true;

function renderNav(pathname: string, hash: string, sync = false) {
    const draw = () =>
        navRoot.render(
            <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                <Navigation pathname={pathname} hash={hash} />
                <Toaster richColors />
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
    contentEl.classList.remove(ENTER_CLASS);
    if (prefersReducedMotion()) return;
    // Force reflow so rapid consecutive navigations restart the enter animation cleanly
    void contentEl.offsetWidth;
    contentEl.classList.add(ENTER_CLASS);
    enterTimer = window.setTimeout(() => {
        contentEl.classList.remove(ENTER_CLASS);
    }, 280);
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
            <main className={`${siteWidth} ${pageBody}`}>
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

async function applyPage(
    page: ParsedPage,
    opts: {
        token: number;
        hash: string;
        push: boolean;
        restoreScroll?: number;
        animate: boolean;
    },
) {
    // Resolve chunks before changing history or replacing the current page.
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
    if (opts.token !== navToken) return;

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
    const token = ++navToken;
    if (activeAbort) {
        activeAbort.abort();
        activeAbort = null;
        finishProgress();
    }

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

    const cached = getCachedPage(destPath, destSearch);
    const controller = new AbortController();
    activeAbort = controller;
    try {
        if (cached ? !isInitialBoot : opts.push) {
            renderNav(destPath, destHash, true);
        }
        if (!cached) startProgress();
        const page = cached ?? (await loadPage(url, controller.signal));
        if (token !== navToken) return;
        if (!cached) finishProgress();
        if (!page) {
            location.href = url.href;
            return;
        }
        await applyPage(page, {
            token,
            hash: destHash,
            push: opts.push,
            restoreScroll: opts.restoreScroll,
            animate: !cached || !isInitialBoot,
        });
    } catch {
        if (token !== navToken) return;
        finishProgress();
        renderNav(currentPathname, location.hash, true);
        location.href = url.href;
    } finally {
        if (activeAbort === controller) activeAbort = null;
    }
}

function setupGlobalListeners() {
    trackScroll();
    setupPrefetch();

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

    const initialPage = readPage(new URL(location.href), document)!;
    storePageInCache(initialPage);
    const initialKind = initialPage.kind;

    const element = await resolveReactElement(initialPage);
    if (element && initialKind === "home") {
        contentRoot = hydrateRoot(contentEl, element);
    } else if (element) {
        contentRoot = createRoot(contentEl);
        contentRoot.render(element);
    } else if (initialKind === "article") {
        const { CopyLink } = await import("@/components/blog/copy-link");
        mountRawIslands(initialPage, { CopyLink }, false);
    } else if (initialKind === "policy") {
        const { PolicyToolbar } =
            await import("@/components/policies/policy-toolbar");
        mountRawIslands(initialPage, { PolicyToolbar }, true);
    }

    isInitialBoot = false;
}

void boot();
