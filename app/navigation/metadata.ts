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

export interface HeadMeta {
    title: string;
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
    return { title: doc.title, nodes };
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
    announcerEl.textContent = meta.title;
}

export function buildHead(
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
