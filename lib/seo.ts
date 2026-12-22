import { xml } from "./blog/public";
import type { Post } from "./blog/contract";

interface Metadata {
    title: string;
    description: string;
    url: string;
    image?: string;
    article?: Post;
}

export function metadata({
    title,
    description,
    url,
    image,
    article,
}: Metadata) {
    const name = xml(title + " | Murtaza Baanihali");
    const canonical = xml(url);
    const summary = xml(description);
    return `<title>${name}</title>
<link rel="canonical" href="${canonical}">
<meta name="description" content="${summary}">
<meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="Murtaza Baanihali">
<meta property="og:type" content="${article ? "article" : "website"}">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${name}">
<meta property="og:description" content="${summary}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@murtazabaanihali">
${image ? `<meta property="og:image" content="${xml(image)}">` : ""}
${
    article
        ? `<link rel="alternate" type="text/markdown" href="${canonical}/raw.md">
<meta property="og:image:alt" content="${xml(article.cover.alt)}">
<meta name="author" content="${xml(article.author)}">
<meta property="article:published_time" content="${xml(article.publishedAt!)}">
<meta property="article:modified_time" content="${xml(article.updatedAt!)}">
<meta property="article:section" content="${xml(article.category)}">`
        : ""
}`;
}
