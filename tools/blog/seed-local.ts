/**
 * Explicit local-only Worker smoke fixture.
 * Seeds local Wrangler R2 emulation with test posts and manifests.
 * Never invokes remote R2 mode or alters remote storage.
 */

import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { serializePost, type Post, type Entry } from "../../lib/blog/contract";
import { hash } from "./images";
import { derive } from "./derived";
import { bytes } from "./storage";

if (!process.argv.includes("--yes")) {
    throw new Error(
        "Pass --yes to replace LOCAL blog fixture state; this never touches remote R2.",
    );
}

const meta: Post = {
    version: 1,
    slug: "local-preview-fixture",
    title: "Local preview: dependable publishing",
    description:
        "A local-only fixture for checking full server-rendered content, metadata, discovery, and draft exclusion.",
    author: "Murtaza Baanihali",
    status: "published",
    category: "ai-agents",
    tags: ["ai-agents", "testing"],
    publishedAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-02T00:00:00Z",
    cover: {
        src: "https://images.example.com/local-only-cover.png",
        alt: "Local fixture illustration, not a production cover",
    },
};

const body =
    "WORKER_RAW_ARTICLE_MARKER: This complete article body must appear in the raw Markdown endpoint.\n\n## First heading\n\nPlain Markdown and **strong text**.\n\n## Second heading\n\nA useful explanation.\n\n## Third heading\n\n| Feature | Status |\n| --- | --- |\n| HTML | Server rendered |\n\n## Fourth heading\n\nA final paragraph with enough content for a table of contents.";

const contentKey = "blog/posts/local-preview-fixture/post.md";
const raw = serializePost(meta, body);
const post: Entry = {
    meta,
    key: contentKey as any,
    revision: hash(raw),
    assets: [],
};

const draftMeta: Post = {
    ...meta,
    slug: "local-hidden-draft",
    title: "HIDDEN_DRAFT_MARKER",
    status: "draft",
    publishedAt: null,
    updatedAt: null,
};
const draftRaw = serializePost(draftMeta, body);

const objects: Record<string, string> = {
    [post.key]: raw,
    "blog/posts/local-hidden-draft/post.md": draftRaw,
    "blog/manifest.json": JSON.stringify({ version: 1, posts: [post] }),
};

await derive(
    {
        async get(key) {
            return objects[key]
                ? { bytes: bytes(objects[key]), etag: hash(objects[key]) }
                : null;
        },
        async put(key, data) {
            objects[key] = new TextDecoder().decode(data);
        },
        async remove(key) {
            delete objects[key];
        },
    },
    [post],
);

const temp = await mkdtemp(join(tmpdir(), "blog-local-fixture-"));

try {
    for (const [key, content] of Object.entries(objects)) {
        const path = join(temp, "object");
        await writeFile(path, content);
        const child = Bun.spawn(
            [
                "bunx",
                "wrangler",
                "r2",
                "object",
                "put",
                "portfolio/" + key,
                "--local",
                ...(process.env.LOCAL_STATE
                    ? ["--persist-to", process.env.LOCAL_STATE]
                    : []),
                "--file",
                path,
            ],
            { stdout: "inherit", stderr: "inherit" },
        );
        if ((await child.exited) !== 0) {
            throw new Error("Local fixture write failed");
        }
    }
} finally {
    await rm(temp, { recursive: true });
}

console.log("Local-only fixture ready: /blog/local-preview-fixture");
