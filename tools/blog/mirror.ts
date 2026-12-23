import { RedisClient, SQL } from "bun";
import { blogCacheTag } from "../../lib/blog/cache";
import type { Entry } from "../../lib/blog/contract";

const latestKey = "portfolio:v1:posts:latest";

async function purgeBlog() {
    const zone = process.env.BLOG_CACHE_ZONE_ID;
    const token = process.env.BLOG_CACHE_PURGE_TOKEN;
    if (!zone || !token) {
        console.warn("Blog edge cache NOT purged: set BLOG_CACHE_ZONE_ID and BLOG_CACHE_PURGE_TOKEN. Stale pages may persist for 24h.");
        return;
    }
    if (!/^[a-f0-9]{32}$/i.test(zone)) throw new Error("Invalid BLOG_CACHE_ZONE_ID");
    const response = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${zone}/purge_cache`,
        {
            method: "POST",
            headers: {
                Authorization: "Bearer " + token,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ tags: [blogCacheTag] }),
            signal: AbortSignal.timeout(10000),
            redirect: "error",
        },
    );
    if (!response.ok || !(await response.json() as { success: boolean }).success)
        throw new Error("Cloudflare purge failed: HTTP " + response.status);
}

// A normal publish writes only changed rows. A full derive repairs the mirror
// from R2, including posts unpublished while the DB was unreachable.
export async function syncMirror(
    posts: Entry[],
    previous?: Entry[],
    deleted?: string,
) {
    if (process.env.NODE_ENV === "test") return [];
    try {
        return await updateMirror(posts, previous, deleted);
    } finally {
        // R2 is already committed, even if the database or Redis failed.
        await purgeBlog().catch((err) => {
            console.error("Blog edge cache NOT purged. Manually purge tag " + blogCacheTag, err.message);
            if (!process.exitCode) process.exitCode = 1;
        });
    }
}

async function updateMirror(posts: Entry[], previous?: Entry[], deleted?: string) {
    if (!process.env.DATABASE_URL) {
        console.warn(
            "DATABASE_URL missing: Dhem listings not updated. Run derive --yes after configuring.",
        );
        return [];
    }
    const old = new Map(previous?.map((p) => [p.meta.slug, p.revision]));
    const rows = posts
        .filter(({ meta, revision }) => {
            const changed = old.get(meta.slug) !== revision;
            old.delete(meta.slug);
            return changed;
        })
        .map(({ meta: p, key, revision }) => ({
            slug: p.slug,
            title: p.title,
            description: p.description,
            author: p.author,
            status: p.status,
            category: p.category,
            tags: p.tags,
            published_at: p.publishedAt,
            updated_at: p.updatedAt,
            cover_src: p.cover.src,
            cover_alt: p.cover.alt,
            content_key: key,
            revision,
        }));
    if (previous && !rows.length && !old.size && !deleted) return [];

    const db = new SQL(process.env.DATABASE_URL, { max: 1 });
    try {
        await db.begin(async (tx) => {
            for (let i = 0; i < rows.length; i += 250) {
                const batch = JSON.stringify(rows.slice(i, i + 250));
                await tx`
          INSERT INTO portfolio.blog_posts AS current_post
            (slug, title, description, author, status, category, tags, published_at,
             updated_at, cover_src, cover_alt, content_key, revision)
          SELECT slug, title, description, author, status, category, tags, published_at,
                 updated_at, cover_src, cover_alt, content_key, revision
          FROM jsonb_populate_recordset(NULL::portfolio.blog_posts, ${batch}::text::jsonb)
          ON CONFLICT (slug) DO UPDATE SET
            title = excluded.title, description = excluded.description, author = excluded.author,
            status = excluded.status, category = excluded.category, tags = excluded.tags,
            published_at = excluded.published_at, updated_at = excluded.updated_at,
            cover_src = excluded.cover_src, cover_alt = excluded.cover_alt,
            content_key = excluded.content_key, revision = excluded.revision
          WHERE current_post.revision <> excluded.revision OR current_post.status <> excluded.status`;
            }
            if (!previous) {
                const slugs = JSON.stringify(posts.map((p) => p.meta.slug));
                await tx`UPDATE portfolio.blog_posts SET status = 'draft'
          WHERE status = 'published' AND slug NOT IN
          (SELECT jsonb_array_elements_text(${slugs}::text::jsonb))`;
            } else {
                for (const slug of old.keys()) {
                    await tx`UPDATE portfolio.blog_posts SET status = 'draft' WHERE slug = ${slug}`;
                }
            }
            if (deleted)
                await tx`DELETE FROM portfolio.blog_posts WHERE slug = ${deleted}`;
        });
    } catch {
        throw new Error(
            "R2 updated, Dhem mirror sync failed. Check DATABASE_URL and schema; repair with blog derive --yes.",
        );
    } finally {
        await db.close();
    }

    if (!process.env.REDIS_URL) return [];
    let redis: RedisClient | undefined;
    try {
        redis = new RedisClient(process.env.REDIS_URL, {
            autoReconnect: false,
            connectionTimeout: 3000,
        });
        await redis.del(latestKey);
        return [latestKey];
    } catch {
        console.warn(
            "Dhem cache invalidation failed; latest posts expire in 60 seconds.",
        );
        return [];
    } finally {
        redis?.close();
    }
}
