export const categories = [
    {
        slug: "engineering",
        name: "Engineering",
        description:
            "Architecture, implementation details, and maintainable software.",
    },
    {
        slug: "building-products",
        name: "Building Products",
        description:
            "From an idea to a useful product: scope, iteration, and shipping.",
    },
    {
        slug: "founder-notes",
        name: "Founder Notes",
        description:
            "Practical notes on decisions and trade-offs as a solo founder.",
    },
    {
        slug: "ai-agents",
        name: "AI & Agents",
        description:
            "AI models, practical uses, integrations, and agent workflows.",
    },
    {
        slug: "ai-news",
        name: "AI News",
        description:
            "Model announcements, releases, and what new AI developments mean.",
    },
    {
        slug: "marketing-growth",
        name: "Marketing & Growth",
        description:
            "Finding an audience, positioning, distribution, and growing a business.",
    },
    {
        slug: "business-ecommerce",
        name: "Business & Ecommerce",
        description:
            "Online business, selling, dropshipping, economics, and the realities behind the hype.",
    },
    {
        slug: "technology",
        name: "Technology",
        description:
            "Technology news, tools, trends, and their effects on everyday life.",
    },
    {
        slug: "perspectives",
        name: "Perspectives",
        description:
            "Opinions, observations, and ideas across topics beyond the specialist sections.",
    },
    {
        slug: "developer-experience",
        name: "Developer Experience",
        description:
            "Tools, APIs, SDKs, and workflows that make development better.",
    },
    {
        slug: "cloud-performance",
        name: "Cloud & Performance",
        description:
            "Deploying, measuring, and operating fast, reliable applications.",
    },
    {
        slug: "design-accessibility",
        name: "Design & Accessibility",
        description: "Thoughtful interfaces and inclusive web experiences.",
    },
] as const;

export const defaultAuthor = () =>
    process.env.BLOG_AUTHOR?.trim() || "Murtaza Baanihali";

export function origin(value: string | undefined, name: string): string {
    if (!value) throw new Error(`Missing ${name}`);
    const url = new URL(value);
    if (
        !["https:", "http:"].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        url.pathname !== "/" ||
        (url.protocol !== "https:" &&
            !["localhost", "127.0.0.1"].includes(url.hostname))
    ) {
        throw new Error(
            `${name} must be an HTTPS origin (HTTP allowed for localhost)`,
        );
    }
    return url.origin;
}
export const canonicalOrigin = "https://dev.dhem.io";

export function siteUrl(path = "/") {
    const configuredOrigin = origin(
        process.env.NEXT_PUBLIC_APP_URL ?? canonicalOrigin,
        "NEXT_PUBLIC_APP_URL",
    );
    // A stale build setting must not publish canonical links to the retired host.
    const base =
        configuredOrigin === "https://developer.dhem.io"
            ? canonicalOrigin
            : configuredOrigin;
    return new URL(path, base).href;
}
export const cdnUrl = (key: string) => {
    const base = origin(
        process.env.NEXT_PUBLIC_MEDIA_CDN_DOMAIN,
        "NEXT_PUBLIC_MEDIA_CDN_DOMAIN",
    );
    if (new URL(base).hostname.endsWith(".r2.dev"))
        throw new Error("Use an R2 custom domain, not r2.dev");
    return new URL(key, base + "/").href;
};
export function coverUrl(src: string) {
    return src.startsWith("https://") ? src : cdnUrl(src);
}
export const MANIFEST_KEY = "blog/manifest.json";
export const HEAD_KEY = "blog/head.json";
export const LOCK_KEY = "blog/publishing.lock";
