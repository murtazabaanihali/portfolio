import { cacheKey, isEligibleAnchor } from "./links";
import { fetchPage, getCachedPage, type ParsedPage } from "./pages";

interface NetworkInformationLike {
    saveData?: boolean;
}

const HOVER_DELAY_MS = 90;
const MAX_PREFETCHES = 2;
const inFlight = new Map<string, Promise<ParsedPage | null>>();

function shouldSkipPrefetch(): boolean {
    const conn = (
        navigator as Navigator & { connection?: NetworkInformationLike }
    ).connection;
    return Boolean(conn?.saveData);
}

function prefetch(anchor: HTMLAnchorElement) {
    if (
        !anchor.isConnected ||
        shouldSkipPrefetch() ||
        inFlight.size >= MAX_PREFETCHES
    )
        return;
    const url = isEligibleAnchor(anchor);
    if (!url || url.search) return;

    const key = cacheKey(url.pathname, url.search);
    if (key === cacheKey(location.pathname, location.search)) return;
    if (inFlight.has(key) || getCachedPage(url.pathname, url.search)) return;

    const task = fetchPage(url)
        .catch(() => null)
        .finally(() => inFlight.delete(key));
    inFlight.set(key, task);
}

export async function loadPage(url: URL, signal: AbortSignal) {
    // A click during prefetch should not issue another Worker request.
    const pending = inFlight.get(cacheKey(url.pathname, url.search));
    if (pending) {
        const page = await pending;
        if (page || signal.aborted) return page;
    }
    return fetchPage(url, signal);
}

export function setupPrefetch() {
    let timer: number | undefined;
    document.addEventListener("pointerover", (event) => {
        if (event.pointerType === "touch") return;
        const anchor = (event.target as Element).closest<HTMLAnchorElement>(
            "a[href]",
        );
        if (
            !anchor ||
            (event.relatedTarget instanceof Node &&
                anchor.contains(event.relatedTarget))
        )
            return;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
            if (anchor.matches(":hover")) prefetch(anchor);
        }, HOVER_DELAY_MS);
    });

    document.addEventListener("focusin", (event) => {
        const anchor = (event.target as Element).closest<HTMLAnchorElement>(
            "a[href]",
        );
        if (anchor?.matches(":focus-visible")) prefetch(anchor);
    });
}
