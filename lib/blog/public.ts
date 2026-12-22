export function validSlug(slug: string) {
    return (
        slug.length <= 100 &&
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) &&
        !["index", "rss", "category", "tag", "raw"].includes(slug)
    );
}

export const jsonLd = (value: unknown) =>
    JSON.stringify(value)
        .replace(/</g, "\\u003c")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
export const xml = (s: string) =>
    s.replace(
        /[<>&"']/g,
        (c) =>
            ({
                "<": "&lt;",
                ">": "&gt;",
                "&": "&amp;",
                '"': "&quot;",
                "'": "&apos;",
            })[c]!,
    );
