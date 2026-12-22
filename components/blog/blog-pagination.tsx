"use client";

import { Button } from "@/components/ui/button";

interface BlogPaginationProps {
    page: number;
    hasMore?: boolean;
    isPending: boolean;
    onPageChange: (page: number) => void;
}

export function BlogPagination({
    page,
    hasMore,
    isPending,
    onPageChange,
}: BlogPaginationProps) {
    return (
        <nav
            aria-label="Pagination"
            className="mt-8 flex items-center justify-center gap-4 border-t border-border pt-6 text-sm sm:mt-10 sm:gap-6 sm:pt-8"
        >
            {page > 1 ? (
                <Button
                    type="button"
                    variant="link"
                    size="sm"
                    disabled={isPending}
                    onClick={() => onPageChange(page - 1)}
                >
                    ← Newer
                </Button>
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
                <Button
                    type="button"
                    variant="link"
                    size="sm"
                    disabled={isPending}
                    onClick={() => onPageChange(page + 1)}
                >
                    Older →
                </Button>
            ) : (
                <span className="text-muted-foreground/40 select-none">
                    Older →
                </span>
            )}
        </nav>
    );
}
