import { Separator } from "@/components/ui/separator";
import { PostRow } from "@/components/blog/post-row";
import type { BlogPostsResult } from "@/swr/blog";

function monthLabel(iso: string | null): string {
    if (!iso) return "Undated";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Undated";
    return d.toLocaleDateString("en", {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    });
}

/** Group posts under month headings and render rows. */
export function PostList({ posts }: { posts: BlogPostsResult["data"] }) {
    if (posts.length === 0) return null;

    const groups = new Map<string, typeof posts>();
    for (const post of posts) {
        const key = monthLabel(post.publishedAt);
        const group = groups.get(key);
        if (group) group.push(post);
        else groups.set(key, [post]);
    }

    return (
        <>
            {[...groups.entries()].map(([label, groupPosts]) => (
                <section
                    key={label}
                    aria-label={label}
                    className="mt-8 sm:mt-10"
                >
                    <div className="flex items-center gap-3 sm:gap-4">
                        <h2 className="text-xs sm:text-sm font-medium text-muted-foreground">
                            {label}
                        </h2>
                        <Separator className="flex-1" />
                    </div>
                    <ol>
                        {groupPosts.map((post) => (
                            <PostRow key={post.slug} post={post} />
                        ))}
                    </ol>
                </section>
            ))}
        </>
    );
}
