"use client";

import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface CategoryFilter {
    slug: string;
    name: string;
}

interface BlogSidebarProps {
    searchInput: string;
    onSearchChange: (value: string) => void;
    categoryFilters: CategoryFilter[];
    activeCategory?: string;
    hasTag: boolean;
    onCategoryClick: (slug?: string) => void;
}

export function BlogSidebar({
    searchInput,
    onSearchChange,
    categoryFilters,
    activeCategory,
    hasTag,
    onCategoryClick,
}: BlogSidebarProps) {
    return (
        <aside className="w-full min-w-0">
            <Card className="min-w-0 p-3 md:sticky md:top-28">
                <div className="relative mb-2">
                    <Search
                        aria-hidden
                        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <Input
                        value={searchInput}
                        onChange={(e) => onSearchChange(e.target.value)}
                        maxLength={200}
                        placeholder="Search articles…"
                        aria-label="Search posts"
                        className="h-9 pl-9 text-base sm:text-sm"
                    />
                    {searchInput && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => onSearchChange("")}
                            className="absolute right-1 top-1/2 size-7 -translate-y-1/2"
                            aria-label="Clear search"
                        >
                            <X className="size-4" />
                        </Button>
                    )}
                </div>

                <nav
                    aria-label="Blog categories"
                    className="-mx-3 flex gap-1.5 overflow-x-auto px-3 pb-1 pt-0.5 touch-pan-x md:mx-0 md:flex-col md:gap-0.5 md:overflow-visible md:px-0 md:pb-0 md:pt-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {categoryFilters.map((c) => {
                        const isActive =
                            !hasTag && (activeCategory ?? "all") === c.slug;
                        return (
                            <button
                                key={c.slug}
                                type="button"
                                onClick={() =>
                                    onCategoryClick(
                                        c.slug === "all" ? undefined : c.slug,
                                    )
                                }
                                aria-current={isActive ? "page" : undefined}
                                className={
                                    "flex shrink-0 items-center rounded-full px-3 py-1.5 text-xs font-medium transition-colors md:w-full md:shrink md:rounded-md md:px-3 md:py-2 md:text-sm " +
                                    (isActive
                                        ? "bg-secondary font-medium text-secondary-foreground"
                                        : "text-muted-foreground hover:bg-accent hover:text-accent-foreground")
                                }
                            >
                                <span className="truncate">{c.name}</span>
                            </button>
                        );
                    })}
                </nav>
            </Card>
        </aside>
    );
}
