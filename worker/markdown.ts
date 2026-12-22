import MarkdownIt from "markdown-it";
import { xml } from "../lib/blog/public";

export interface TocItem {
    id: string;
    title: string;
    depth: number;
}

interface RenderEnv {
    toc: TocItem[];
    tocIndex: number;
    anchorDepths: boolean[];
    origin: string;
    [key: string]: unknown;
    [key: symbol]: unknown;
}

const TASK_RE = /^\[([ xX])\]\s+/;

const SAFE_SCHEME_RE = /^(?:https?:\/\/|mailto:)/i;

function safeHref(raw: string, image = false): boolean {
    const trimmed = raw.trim();
    if (!trimmed) return false;
    if (/^\/(?!\/)/.test(trimmed) || (!image && trimmed.startsWith("#"))) {
        return !/[\x00-\x20\\]/.test(trimmed);
    }
    if (!SAFE_SCHEME_RE.test(trimmed)) return false;
    if (image && /^mailto:/i.test(trimmed)) return false;
    try {
        const parsed = new URL(trimmed);
        return !parsed.username && !parsed.password;
    } catch {
        return false;
    }
}

function slugify(value: string): string {
    return value
        .toLowerCase()
        .replace(/[^\w\s-]/g, "")
        .trim()
        .replace(/\s+/g, "-");
}

function isExternalLink(href: string, origin: string): boolean {
    if (!/^https?:\/\//i.test(href)) return false;
    // Fast path avoids constructing URL for same-origin links.
    if (
        href.startsWith(origin) &&
        (href.length === origin.length ||
            href[origin.length] === "/" ||
            href[origin.length] === "?" ||
            href[origin.length] === "#")
    ) {
        return false;
    }
    return true;
}

// Hoisted once per Worker isolate to avoid per-request parser compilation.
// `linkify: false` cuts CPU time ~4x on large posts (linkify-it scans every text token).
const md = new MarkdownIt({
    html: false,
    linkify: false,
    breaks: false,
    typographer: false,
});

md.validateLink = (url: string) => safeHref(url, false);

// GFM task list support (`- [ ]` / `- [x]`) without enabling raw HTML.
md.core.ruler.after("inline", "task_lists", (state) => {
    const tokens = state.tokens;
    for (let i = 2; i < tokens.length; i++) {
        const inline = tokens[i];
        if (inline.type !== "inline" || !inline.children?.length) continue;
        if (tokens[i - 1].type !== "paragraph_open") continue;
        if (tokens[i - 2].type !== "list_item_open") continue;

        const first = inline.children[0];
        if (first.type !== "text") continue;
        const match = TASK_RE.exec(first.content);
        if (!match) continue;

        const checked = match[1].toLowerCase() === "x";
        first.content = first.content.slice(match[0].length);

        const checkbox = new state.Token("task_checkbox", "", 0);
        checkbox.meta = { checked };
        inline.children.unshift(checkbox);

        tokens[i - 2].attrJoin("class", "task-list-item");

        // Mark enclosing list container for list-style cleanup.
        for (let j = i - 3; j >= 0; j--) {
            if (
                tokens[j].type === "bullet_list_open" ||
                tokens[j].type === "ordered_list_open"
            ) {
                const existing = String(tokens[j].attrGet("class") ?? "");
                if (!existing.split(/\s+/).includes("contains-task-list")) {
                    tokens[j].attrJoin("class", "contains-task-list");
                }
                break;
            }
        }
    }
});

md.renderer.rules.task_checkbox = (tokens, idx) => {
    const checked = Boolean(tokens[idx].meta?.checked);
    const label = checked ? "Completed task" : "Incomplete task";
    return `<input type="checkbox" class="task-checkbox" disabled${checked ? " checked" : ""} aria-label="${label}">`;
};

md.renderer.rules.heading_open = (tokens, idx, _options, env) => {
    const state = env as RenderEnv | undefined;
    const token = tokens[idx];
    const tag = token.tag;
    const depth = Number(tag[1]);
    const next = tokens[idx + 1];
    const text = next?.type === "inline" ? next.content : "";

    let id = slugify(text);
    if (
        state &&
        (depth === 2 || depth === 3) &&
        state.tocIndex < state.toc.length
    ) {
        id = state.toc[state.tocIndex++].id;
    }

    const withAnchor = (depth === 2 || depth === 3) && Boolean(id);
    state?.anchorDepths.push(withAnchor);

    const idAttr = id ? ` id="${xml(id)}"` : "";
    if (withAnchor) {
        return `<${tag}${idAttr}><a class="heading-anchor" href="#${xml(id)}">`;
    }
    return `<${tag}${idAttr}>`;
};

md.renderer.rules.heading_close = (tokens, idx, _options, env) => {
    const state = env as RenderEnv | undefined;
    const tag = tokens[idx].tag;
    const withAnchor = state?.anchorDepths.pop();
    return withAnchor ? `</a></${tag}>\n` : `</${tag}>\n`;
};

md.renderer.rules.table_open = () =>
    '<div class="table-scroll" tabindex="0" role="region" aria-label="Article table"><table>\n';

md.renderer.rules.table_close = () => "</table></div>\n";

md.renderer.rules.fence = (tokens, idx) => {
    const token = tokens[idx];
    const rawInfo = token.info.trim();
    const lang = rawInfo ? rawInfo.split(/\s+/)[0] : "";
    const safeLang = /^[a-zA-Z0-9_+-]+$/.test(lang) ? lang : "";
    const cls = safeLang ? ` class="language-${xml(safeLang)}"` : "";
    const label = safeLang ? xml(safeLang) : "code";
    const escaped = xml(token.content);

    return (
        `<div class="code-block">` +
        `<div class="code-block-header">` +
        `<span class="code-block-lang">${label}</span>` +
        `<button type="button" class="code-copy" data-copy-code aria-label="Copy code">Copy</button>` +
        `</div>` +
        `<pre><code${cls}>${escaped}</code></pre>` +
        `</div>\n`
    );
};

md.renderer.rules.image = (tokens, idx, _options, _env, self) => {
    const token = tokens[idx];
    const src = String(token.attrGet("src") ?? "");
    if (!safeHref(src, true)) return "";

    const alt = self.renderInlineAsText(token.children || [], _options, _env);
    const title = String(token.attrGet("title") ?? "");
    const img =
        `<img src="${xml(src)}" alt="${xml(alt)}"` +
        ` loading="lazy" decoding="async" width="1200" height="675"` +
        ` class="rounded-lg object-cover"${title ? ` title="${xml(title)}"` : ""}>`;

    if (title) {
        return `<figure class="article-figure">${img}<figcaption>${xml(title)}</figcaption></figure>`;
    }
    return img;
};

const defaultLinkOpen =
    md.renderer.rules.link_open ??
    ((tokens, idx, options, _env, self) =>
        self.renderToken(tokens, idx, options));

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
    const state = env as RenderEnv | undefined;
    const token = tokens[idx];
    const href = String(token.attrGet("href") ?? "");
    if (state && isExternalLink(href, state.origin)) {
        token.attrSet("target", "_blank");
        token.attrSet("rel", "noopener noreferrer");
    }
    return defaultLinkOpen(tokens, idx, options, env, self);
};

export function renderMarkdown(
    body: string,
    toc: TocItem[] = [],
    origin = "https://dev.dhem.io",
): string {
    const env: RenderEnv = {
        toc,
        tocIndex: 0,
        anchorDepths: [],
        origin,
    };
    return md.render(body, env);
}
