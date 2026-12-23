import { SWRConfig } from "swr";
import { Separator } from "@/components/ui/separator";
import { BlogListing } from "@/components/blog/blog-listing";
import { postsKey } from "@/swr/blog";
import type { Posts } from "@/lib/api";
import {
    pageBody,
    pageIntro,
    pageTitle,
    siteWidth,
} from "@/lib/layout-classes";

export default function Blog({ initial }: { initial: Posts }) {
    const query = new URLSearchParams(location.search);
    const category = query.get("category") || undefined;
    const tag = query.get("tag") || undefined;
    const search = query.get("q")?.trim();
    const key = postsKey({ page: initial.page, category, tag, search });
    return (
        <SWRConfig value={{ fallback: { [key]: initial } }}>
            <main className={`${siteWidth} ${pageBody}`}>
                <header className="pb-6 sm:pb-8">
                    <h1 className={pageTitle}>
                        Notes from building software<span>.</span>
                    </h1>
                    <p className={pageIntro}>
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
