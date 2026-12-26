import policy from "../build/policy.txt";
import shell from "../build/shell.html";
import { defaultApi } from "../lib/api";
import { jsonLd } from "../lib/blog/public";

export const securityHeaders = JSON.parse(policy) as Record<string, string>;
// Bust caches.default entries whenever the built HTML shell (asset hashes) changes.
export const buildId = (() => {
    let h = 2166136261;
    for (let i = 0; i < shell.length; i++)
        h = Math.imul(h ^ shell.charCodeAt(i), 16777619);
    return (h >>> 0).toString(36);
})();

export interface Env {
    ASSETS: Fetcher;
    BLOG_CONTENT: R2Bucket;
    VITE_API_URL?: string;
}

export function response(
    body: BodyInit,
    type: string,
    headers: Record<string, string> = {},
) {
    return new Response(body, {
        headers: {
            "Content-Type": type + "; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=86400",
            "X-Content-Type-Options": "nosniff",
            "X-Frame-Options": "DENY",
            "Referrer-Policy": "strict-origin-when-cross-origin",
            ...headers,
        },
    });
}

export function page(
    head: string,
    body: string | ReadableStream,
    data?: unknown,
) {
    return new HTMLRewriter()
        .on("head", {
            element(el) {
                el.append(head, { html: true });
            },
        })
        .on("#content", {
            element(el) {
                el.setInnerContent(body, { html: true });
                if (data)
                    el.after(
                        `<script type="application/json" id="page-data">${jsonLd(data)}</script>`,
                        { html: true },
                    );
            },
        })
        .transform(response(shell, "text/html"));
}

export async function notFound(url: URL, env: Env) {
    const asset = await env.ASSETS.fetch(new URL("/404", url));
    return new Response(asset.body, {
        status: 404,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex",
        },
    });
}

export function unavailable(status = 503) {
    return new Response("Temporarily unavailable. Please retry.", {
        status,
        headers: { ...securityHeaders, "Cache-Control": "no-store", "Retry-After": "60" },
    });
}

export async function api(env: Env, path: string) {
    return fetch((env.VITE_API_URL || defaultApi) + path, {
        signal: AbortSignal.timeout(8000),
        redirect: "manual",
    });
}
