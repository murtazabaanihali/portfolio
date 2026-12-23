export type HistoryState = { scrollY?: number } & Record<string, unknown>;

export function prefersReducedMotion(): boolean {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function scrollToHash(hash: string, smooth: boolean): boolean {
    if (!hash || hash === "#") return false;
    const id = decodeURIComponent(hash.slice(1));
    const target = document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({
        behavior: smooth && !prefersReducedMotion() ? "smooth" : "instant",
    });
    return true;
}

export function restoreScrollPosition(y: number) {
    window.scrollTo({ top: y, behavior: "instant" });
    // Retry once after next layout frame for newly rendered images/sections
    requestAnimationFrame(() => {
        if (Math.abs(window.scrollY - y) > 4) {
            window.scrollTo({ top: y, behavior: "instant" });
        }
    });
}

let scrollTimer: number | undefined;

function cancelPendingSave() {
    window.clearTimeout(scrollTimer);
    scrollTimer = undefined;
}

export function saveCurrentScroll() {
    cancelPendingSave();
    const state = (history.state ?? {}) as HistoryState;
    if (state.scrollY === window.scrollY) return;
    history.replaceState(
        { ...state, scrollY: window.scrollY },
        "",
        location.href,
    );
}

export function trackScroll() {
    if ("scrollRestoration" in history) {
        history.scrollRestoration = "manual";
    }

    // Browsers rate-limit history writes. Save after scrolling settles,
    // or immediately before pushing a new entry.
    window.addEventListener(
        "scroll",
        () => {
            cancelPendingSave();
            scrollTimer = window.setTimeout(saveCurrentScroll, 350);
        },
        { passive: true },
    );
    window.addEventListener("popstate", cancelPendingSave);
    window.addEventListener("pagehide", saveCurrentScroll);
}
