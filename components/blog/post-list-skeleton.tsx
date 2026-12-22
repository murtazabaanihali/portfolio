import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

const ROW_PRESETS = [
    { meta: "w-32 sm:w-36", date: "w-20", title: "w-11/12", desc2: "w-4/5" },
    { meta: "w-24 sm:w-28", date: "w-20", title: "w-4/5", desc2: "w-3/5" },
    { meta: "w-28 sm:w-32", date: "w-20", title: "w-5/6", desc2: "w-2/3" },
] as const;

export function PostListSkeleton({ featured = true }: { featured?: boolean }) {
    return (
        <div role="status" aria-label="Loading articles" className="min-w-0">
            <span className="sr-only">Loading articles…</span>
            {featured && (
                <Card className="overflow-hidden">
                    <div className="grid md:grid-cols-2">
                        <Skeleton className="aspect-[16/10] rounded-none sm:aspect-[16/9] md:aspect-auto md:min-h-[300px]" />
                        <div className="flex flex-col justify-center p-5 sm:p-7 md:p-10">
                            <Skeleton className="mb-2.5 h-[22px] w-14 rounded-full bg-secondary sm:mb-3" />
                            <div className="flex h-4 items-center gap-2 sm:h-5">
                                <Skeleton className="h-3 w-20 bg-muted/70 sm:h-3.5" />
                                <span
                                    aria-hidden
                                    className="size-0.5 rounded-full bg-muted-foreground/40"
                                />
                                <Skeleton className="h-3 w-20 bg-muted/70 sm:h-3.5" />
                            </div>
                            <div className="mt-2.5 space-y-2 sm:mt-3 sm:space-y-2.5">
                                <Skeleton className="h-5 w-11/12 sm:h-6 md:h-7" />
                                <Skeleton className="h-5 w-3/4 sm:h-6 md:h-7" />
                                <Skeleton className="hidden md:block md:h-7 md:w-3/5" />
                            </div>
                            <div className="mt-2.5 space-y-1.5 sm:mt-3 sm:space-y-2">
                                <Skeleton className="h-3 w-full bg-muted/70 sm:h-3.5 md:h-4" />
                                <Skeleton className="h-3 w-4/5 bg-muted/70 sm:h-3.5 md:h-4" />
                                <Skeleton className="hidden bg-muted/70 sm:block sm:h-3.5 sm:w-3/5 md:h-4" />
                            </div>
                        </div>
                    </div>
                </Card>
            )}

            <section aria-hidden="true" className="mt-8 sm:mt-10">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="flex h-4 items-center sm:h-5">
                        <Skeleton className="h-3 w-24 bg-muted/70 sm:h-3.5 sm:w-28" />
                    </div>
                    <Separator className="flex-1" />
                </div>

                <ol>
                    {ROW_PRESETS.map((row, i) => (
                        <li
                            key={i}
                            className="border-b border-border/60 py-4 last:border-b-0 sm:py-6"
                        >
                            <div className="flex items-start gap-3.5 sm:gap-6">
                                <Skeleton className="size-16 shrink-0 rounded-lg sm:size-24" />
                                <div className="min-w-0 flex-1">
                                    <div className="flex h-4 items-center gap-2 sm:h-5">
                                        <Skeleton
                                            className={`h-3 bg-muted/70 sm:h-3.5 ${row.meta}`}
                                        />
                                        <span className="size-0.5 rounded-full bg-muted-foreground/40" />
                                        <Skeleton
                                            className={`h-3 bg-muted/70 sm:h-3.5 ${row.date}`}
                                        />
                                    </div>
                                    <div className="mt-1 flex h-[22px] items-center sm:h-7">
                                        <Skeleton
                                            className={`h-4 sm:h-5 ${row.title}`}
                                        />
                                    </div>
                                    <div className="mt-1.5 space-y-1.5 sm:mt-2 sm:space-y-2">
                                        <Skeleton className="h-3 w-full bg-muted/70 sm:h-3.5" />
                                        <Skeleton
                                            className={`h-3 bg-muted/70 sm:h-3.5 ${row.desc2}`}
                                        />
                                    </div>
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
}
