"use client";

import { useEffect, useRef, useCallback, useState } from "react";
import { Loader2, X } from "lucide-react";

import { applyHead, parseHead } from "@/app/navigation/metadata";
import { blogMetadata, metadata } from "@/lib/seo";
import { saveCurrentScroll } from "@/app/navigation/scroll";
import { Button } from "@/components/ui/button";
import { BlogPagination } from "@/components/blog/blog-pagination";
import {
    BlogSidebar,
    type CategoryFilter,
} from "@/components/blog/blog-sidebar";
import { FeaturedPost } from "@/components/blog/featured-post";
import { PostList } from "@/components/blog/post-list";
import { PostListSkeleton } from "@/components/blog/post-list-skeleton";
import { categories } from "@/lib/blog/config";
import { BLOG_SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import { useBlogPosts } from "@/swr/blog";

interface BlogListingProps {
    initialCategory?: string;
    initialTag?: string;
    initialSearch?: string;
    initialPage?: number;
}

const categoryFilters: CategoryFilter[] = [
    { slug: "all", name: "All" },
    ...categories.map((c) => ({ slug: c.slug, name: c.name })),
];

export function BlogListing({
    initialCategory,
    initialTag,
    initialSearch = "",
    initialPage = 1,
}: BlogListingProps) {
    const [searchInput, setSearchInput] = useState(initialSearch);
    const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
    const [category, setCategory] = useState<string | undefined>(
        initialCategory,
    );
    const [tag, setTag] = useState<string | undefined>(initialTag);
    const [page, setPage] = useState<number>(initialPage);
    const {
        data,
        error,
        isLoading: isPending,
    } = useBlogPosts({ page, category, tag, search: debouncedSearch });

    const scrollAfterFetch = useRef(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const urlSyncMode = useRef<"replace" | "push" | "skip">("replace");

    // Debounce search input
    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput.trim() !== debouncedSearch) {
                urlSyncMode.current = "replace";
                setPage(1);
                setDebouncedSearch(searchInput.trim());
            }
        }, BLOG_SEARCH_DEBOUNCE_MS);

        return () => clearTimeout(timer);
    }, [searchInput, debouncedSearch]);

    // Update URL query string without full page reloads
    const updateUrl = useCallback(
        (
            newPage: number,
            newCategory?: string,
            newTag?: string,
            newSearch?: string,
            mode: "replace" | "push" = "replace",
        ) => {
            const params = new URLSearchParams();
            if (newSearch) params.set("q", newSearch);
            if (newCategory) params.set("category", newCategory);
            if (newTag) params.set("tag", newTag);
            if (newPage > 1) params.set("page", String(newPage));

            const qs = params.toString();
            const newHref = qs ? `/blog?${qs}` : "/blog";
            const currentHref = location.pathname + location.search;
            if (mode === "push" && newHref !== currentHref) {
                saveCurrentScroll();
                window.history.pushState({ scrollY: 0 }, "", newHref);
            } else if (newHref !== currentHref) {
                window.history.replaceState(
                    { ...(window.history.state ?? {}) },
                    "",
                    newHref,
                );
            }
        },
        [],
    );

    // Sync local state when browser Back/Forward or SPA link targets /blog?...
    useEffect(() => {
        const syncFromLocation = () => {
            if (location.pathname !== "/blog") return;
            const query = new URLSearchParams(location.search);
            const nextSearch = query.get("q")?.trim() ?? "";
            const nextCategory = query.get("category") || undefined;
            const nextTag = query.get("tag") || undefined;
            const rawPage = Number(query.get("page") || "1");
            const nextPage =
                Number.isFinite(rawPage) && rawPage > 0
                    ? Math.floor(rawPage)
                    : 1;

            urlSyncMode.current = "skip";
            setSearchInput(nextSearch);
            setDebouncedSearch(nextSearch);
            setCategory(nextCategory);
            setTag(nextTag);
            setPage(nextPage);
        };

        window.addEventListener("popstate", syncFromLocation);
        window.addEventListener("spa:blog-query", syncFromLocation);
        return () => {
            window.removeEventListener("popstate", syncFromLocation);
            window.removeEventListener("spa:blog-query", syncFromLocation);
        };
    }, []);

    useEffect(() => {
        const mode = urlSyncMode.current;
        if (mode !== "skip") {
            updateUrl(page, category, tag, debouncedSearch, mode);
            urlSyncMode.current = "replace";
        } else {
            urlSyncMode.current = "replace";
        }
        if (!isPending && scrollAfterFetch.current) {
            containerRef.current?.scrollIntoView({
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
                    .matches
                    ? "instant"
                    : "smooth",
            });
            scrollAfterFetch.current = false;
        }
    }, [page, category, tag, debouncedSearch, updateUrl, isPending]);

    const handlePageChange = (newPage: number) => {
        scrollAfterFetch.current = true;
        urlSyncMode.current = "push";
        setPage(newPage);
    };

    const handleCategoryClick = (catSlug?: string) => {
        urlSyncMode.current = "push";
        setPage(1);
        setCategory(catSlug === category ? undefined : catSlug);
    };

    const handleClearAll = () => {
        urlSyncMode.current = "push";
        setSearchInput("");
        setDebouncedSearch("");
        setCategory(undefined);
        setTag(undefined);
        setPage(1);
    };

    const posts = data?.data ?? [];
    const hasActiveFilters = Boolean(category || tag || debouncedSearch);

    const empty = data?.page === page && !posts.length;
    useEffect(() => {
        if (location.pathname === "/blog") {
            applyHead(parseHead(metadata(blogMetadata(page, hasActiveFilters, empty))));
        }
    }, [page, hasActiveFilters, empty]);

    // Featured post only shown on page 1 with no filters active
    const featured =
        !hasActiveFilters && page === 1 && posts.length > 0
            ? posts[0]
            : undefined;

    const listedPosts = featured ? posts.slice(1) : posts;
    const showPagination = page > 1 || data?.hasMore;

    const activeCategoryName =
        category === "all" || !category
            ? "All articles"
            : (categoryFilters.find((c) => c.slug === category)?.name ??
              "Articles");

    return (
        <div ref={containerRef} className="scroll-mt-24">
            <div className="grid gap-6 sm:gap-8 md:gap-10 md:grid-cols-[260px_minmax(0,1fr)]">
                <BlogSidebar
                    searchInput={searchInput}
                    onSearchChange={setSearchInput}
                    categoryFilters={categoryFilters}
                    activeCategory={category}
                    hasTag={Boolean(tag)}
                    onCategoryClick={handleCategoryClick}
                />

                {/* Main column: featured + posts */}
                <div className="min-w-0">
                    {(hasActiveFilters || (isPending && data)) && (
                        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground sm:mb-6 sm:text-sm">
                            {tag && <span>Tagged “{tag}”</span>}
                            {category && <span>{activeCategoryName}</span>}
                            {debouncedSearch && (
                                <span>Search: “{debouncedSearch}”</span>
                            )}
                            {data && isPending && (
                                <span
                                    role="status"
                                    className="inline-flex items-center gap-1.5"
                                >
                                    <Loader2
                                        aria-hidden="true"
                                        className="size-3.5 motion-safe:animate-spin text-primary"
                                    />{" "}
                                    Updating articles…
                                </span>
                            )}
                            {hasActiveFilters && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleClearAll}
                                    className="h-6 gap-1 px-2 text-xs text-muted-foreground sm:h-7"
                                >
                                    <X aria-hidden className="size-3" /> Clear
                                </Button>
                            )}
                        </div>
                    )}

                    <div
                        aria-busy={isPending}
                        className={`transition-opacity duration-200 ${
                            isPending && data?.data.length
                                ? "opacity-75"
                                : "opacity-100"
                        }`}
                    >
                        {error ? (
                            <p role="alert">
                                Could not load articles.{" "}
                                <a className="underline" href="/blog">
                                    Reset filters
                                </a>
                            </p>
                        ) : !data || (!posts.length && isPending) ? (
                            <PostListSkeleton
                                featured={!hasActiveFilters && page === 1}
                            />
                        ) : !posts.length ? (
                            <section className="py-20 text-center">
                                <h2 className="text-lg font-semibold tracking-tight">
                                    {hasActiveFilters
                                        ? "No matching articles"
                                        : "Nothing published yet"}
                                </h2>
                                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                                    {hasActiveFilters
                                        ? "Try a different search or clear your filters."
                                        : "New pieces are in progress. Subscribe to the RSS feed to follow along."}
                                </p>
                                {hasActiveFilters && (
                                    <Button
                                        type="button"
                                        variant="link"
                                        size="sm"
                                        onClick={handleClearAll}
                                        className="mt-4"
                                    >
                                        Browse all posts
                                    </Button>
                                )}
                            </section>
                        ) : (
                            <>
                                {featured && <FeaturedPost post={featured} />}
                                <PostList posts={listedPosts} />
                            </>
                        )}

                        {showPagination && (
                            <BlogPagination
                                page={page}
                                hasMore={data?.hasMore}
                                filtered={hasActiveFilters}
                                isPending={isPending}
                                onPageChange={handlePageChange}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
