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

export function saveCurrentScroll() {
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
}
