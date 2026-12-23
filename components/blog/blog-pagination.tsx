"use client";

import { Button } from "@/components/ui/button";

interface BlogPaginationProps {
    page: number;
    filtered: boolean;
    hasMore?: boolean;
    isPending: boolean;
    onPageChange: (page: number) => void;
}

export function BlogPagination({
    page,
    hasMore,
    filtered,
    isPending,
    onPageChange,
}: BlogPaginationProps) {
    function pageLink(target: number, label: string) {
        if (filtered || isPending) {
            return (
                <Button type="button" variant="link" size="sm" disabled={isPending}
                    onClick={() => onPageChange(target)}>
                    {label}
                </Button>
            );
        }
        return (
            <Button asChild variant="link" size="sm">
                <a href={target === 1 ? "/blog" : "/blog?page=" + target}
                    onClick={(event) => {
                        if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
                        event.preventDefault();
                        onPageChange(target);
                    }}>
                    {label}
                </a>
            </Button>
        );
    }
    const newer = pageLink(page - 1, "← Newer");
    const older = pageLink(page + 1, "Older →");
    return (
        <nav
            aria-label="Pagination"
            className="mt-8 flex items-center justify-center gap-4 border-t border-border pt-6 text-sm sm:mt-10 sm:gap-6 sm:pt-8"
        >
            {page > 1 ? (
                newer
            ) : (
                <span className="text-muted-foreground/40 select-none">
                    ← Newer
                </span>
            )}
            <span className="text-xs text-muted-foreground sm:text-sm">
                Page{" "}
                <span className="tabular-nums text-foreground">{page}</span>
            </span>
            {hasMore ? (
                older
            ) : (
                <span className="text-muted-foreground/40 select-none">
                    Older →
                </span>
            )}
        </nav>
    );
}
