import { SWRConfig } from "swr";
import { Separator } from "@/components/ui/separator";
import { BlogListing } from "@/components/blog/blog-listing";
import { postsKey } from "@/swr/blog";
import type { Posts } from "@/lib/api";

export default function Blog({ initial }: { initial: Posts }) {
    const query = new URLSearchParams(location.search);
    const category = query.get("category") || undefined;
    const tag = query.get("tag") || undefined;
    const search = query.get("q")?.trim();
    const key = postsKey({ page: initial.page, category, tag, search });
    return (
        <SWRConfig value={{ fallback: { [key]: initial } }}>
            <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pb-24 sm:pt-28 md:px-8">
                <header className="pb-6 sm:pb-8">
                    <h1 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl">
                        Notes from building software.
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:mt-4 sm:text-base md:mt-4 md:text-lg">
                        Articles on engineering, building products, and the
                        realities of running software businesses.
                    </p>
                </header>
                <Separator className="mb-6 sm:mb-10" />
                <BlogListing
                    initialCategory={category}
                    initialTag={tag}
                    initialSearch={search}
                    initialPage={initial.page}
                />
            </main>
        </SWRConfig>
    );
}
