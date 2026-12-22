// Shared with the CDN reader so it can skip YAML parsing and validation.
export function splitMarkdown(raw: string) {
    if (raw.length > 500_000) throw new Error("Markdown exceeds 500KB");
    const cleaned = raw
        .replace(/^\uFEFF/, "")
        .trim()
        .replace(/^```(?:markdown|md)?\r?\n/i, "")
        .replace(/\r?\n```$/i, "");
    const match = cleaned.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]+)$/);
    if (!match)
        throw new Error(
            "Expected YAML frontmatter and a nonempty Markdown body",
        );
    return { frontmatter: match[1], body: match[2].trim() + "\n" };
}
