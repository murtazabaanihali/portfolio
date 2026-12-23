import { metadata } from "@/lib/seo";

const SEO_SELECTORS = [
    'link[rel="canonical"]',
    'link[rel="alternate"][type="text/markdown"]',
    'meta[name="description"]',
    'meta[name="robots"]',
    'meta[name="author"]',
    'meta[name^="twitter:"]',
    'script[type="application/ld+json"]',
    'meta[property^="og:"]',
    'meta[property^="article:"]',
].join(", ");

export interface HeadMeta {
    title: string;
    schema?: string;
    nodes: Array<{ tag: "meta" | "link"; attrs: Array<[string, string]> }>;
}

// Accessible route title announcer for screen readers
const announcerEl = document.createElement("div");
announcerEl.className = "sr-only";
announcerEl.setAttribute("aria-live", "polite");
announcerEl.setAttribute("aria-atomic", "true");
document.body.appendChild(announcerEl);

export function captureHead(doc: Document): HeadMeta {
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
    const schema = doc.head.querySelector('script[type="application/ld+json"]')?.textContent;
    return { title: doc.title, nodes, schema: schema ?? undefined };
}

export function applyHead(meta: HeadMeta) {
    document.title = meta.title;
    document.head.querySelectorAll(SEO_SELECTORS).forEach((el) => el.remove());
    for (const node of meta.nodes) {
        const el = document.createElement(node.tag);
        for (const [name, value] of node.attrs) {
            el.setAttribute(name, value);
        }
        document.head.appendChild(el);
    }
    if (meta.schema) {
        const script = document.createElement("script");
        script.type = "application/ld+json";
        script.textContent = meta.schema;
        document.head.appendChild(script);
    }
    announcerEl.textContent = meta.title;
}

export function buildHead(
    title: string,
    description: string,
    url: string,
    image?: string,
): HeadMeta {
    return parseHead(metadata({ title, description, url, image }));
}

export function parseHead(html: string): HeadMeta {
    return captureHead(new DOMParser().parseFromString(html, "text/html"));
}
