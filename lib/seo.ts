import { canonicalOrigin } from "./blog/config";
import { jsonLd, xml } from "./blog/public";
import type { Post } from "./blog/contract";

interface Metadata {
    title: string;
    description: string;
    url: string;
    image?: string;
    article?: Post;
    noindex?: boolean;
}

const owner = "Murtaza Baanihali";
export const projectsTitle = "Web, Mobile & AI Projects";
export const projectsDescription =
    "Explore Murtaza Baanihali’s web, mobile and AI projects, with screenshots, technology stacks and links to live products and source code where available.";

export function blogMetadata(page: number, filtered: boolean, empty: boolean) {
    return {
        title: "Software Engineering & Product Blog" + (page > 1 ? " – Page " + page : ""),
        description: "Articles on engineering, building products, and the realities of running software businesses.",
        url: canonicalOrigin + "/blog" + (!filtered && page > 1 ? "?page=" + page : ""),
        noindex: filtered || (page > 1 && empty),
    };
}

function structuredData({ title, description, url, image }: Metadata) {
    const { origin, pathname } = new URL(url);
    const home = origin + "/";
    const person = {
        "@type": "Person",
        "@id": home + "#person",
        name: owner,
        url: home,
    };
    const website = { "@id": home + "#website" };
    const project = pathname.startsWith("/projects/");
    const collection = pathname === "/projects" || pathname === "/blog";
    const graph: object[] = [
        {
            "@type": pathname === "/" ? "ProfilePage" : collection ? "CollectionPage" : "WebPage",
            "@id": url + "#page",
            url,
            name: title,
            description,
            inLanguage: "en",
            isPartOf: website,
            mainEntity: pathname === "/" ? { "@id": person["@id"] } : project ? {
                "@type": "CreativeWork",
                name: title,
                description,
                image,
                url,
                creator: person,
            } : undefined,
        },
    ];
    if (pathname === "/") {
        graph.push(
            { ...website, "@type": "WebSite", name: owner, url: home, publisher: { "@id": person["@id"] } },
            {
                ...person,
                jobTitle: "Senior Full-Stack Developer & Founder",
                worksFor: { "@type": "Organization", name: "Dhem" },
                sameAs: [
                    "https://github.com/murtazabaanihali",
                    "https://www.linkedin.com/in/murtazabaanihali/",
                    "https://x.com/murtazabanihali",
                ],
            },
        );
    } else {
        const trail = [["Home", home]];
        if (project) trail.push(["Projects", origin + "/projects"]);
        if (pathname === "/blog" && url.includes("?")) trail.push(["Blog", origin + "/blog"]);
        trail.push([title, url]);
        graph.push({
            "@type": "BreadcrumbList",
            itemListElement: trail.map(([name, item], index) => ({
                "@type": "ListItem", position: index + 1, name, item,
            })),
        });
    }
    return `<script type="application/ld+json">${jsonLd({ "@context": "https://schema.org", "@graph": graph })}</script>`;
}

export function metadata(input: Metadata) {
    const { title, description, url, article, noindex } = input;
    const name = xml(title + " | " + owner);
    const canonical = xml(url);
    const summary = xml(description);
    const image = xml(input.image || new URL("/home/summit.webp", url).href);
    const alt = xml(article?.cover.alt ?? (input.image ? title : "Mountain landscape from Murtaza Baanihali’s portfolio"));
    return `<title>${name}</title>
${noindex ? "" : `<link rel="canonical" href="${canonical}">`}
<meta name="description" content="${summary}">
<meta name="robots" content="${noindex ? "noindex, follow" : "max-image-preview:large, max-snippet:-1, max-video-preview:-1"}">
<meta name="author" content="${xml(article?.author ?? owner)}">
<meta property="og:site_name" content="${owner}">
<meta property="og:type" content="${article ? "article" : "website"}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${summary}">
<meta property="og:image" content="${image}">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@murtazabanihali">
<meta name="twitter:title" content="${name}">
<meta name="twitter:description" content="${summary}">
<meta name="twitter:image" content="${image}">
<meta name="twitter:image:alt" content="${alt}">
${
    article
        ? `<link rel="alternate" type="text/markdown" href="${canonical}/raw.md">
<meta property="article:published_time" content="${xml(article.publishedAt!)}">
<meta property="article:modified_time" content="${xml(article.updatedAt ?? article.publishedAt!)}">
<meta property="article:section" content="${xml(article.category)}">`
        : noindex ? "" : structuredData(input)
}`;
}
