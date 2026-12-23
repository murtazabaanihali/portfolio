import { useState } from "react";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { SKILL_CATEGORIES } from "@/components/constant";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { homeSection } from "@/components/home-classes";
import { pageTitle, siteWidth } from "@/lib/layout-classes";

export function SkillsGrid() {
    const [selected, setSelected] = useState(0);
    const category = SKILL_CATEGORIES[selected];

    return (
        <section id="tools" className={`${siteWidth} ${homeSection}`}>
            <h2 className={pageTitle}>
                Tools &amp; technologies<span>.</span>
            </h2>
            <div className="mt-8 grid gap-6 md:mt-12 md:grid-cols-[minmax(220px,27%)_1fr] lg:gap-14">
                <div
                    role="group"
                    aria-label="Technology categories"
                    className="grid grid-cols-2 gap-2 self-start md:grid-cols-1"
                >
                    {SKILL_CATEGORIES.map(({ title, icon: Icon }, index) => (
                        <Button
                            key={title}
                            variant="ghost"
                            aria-pressed={selected === index}
                            aria-controls="tool-panel"
                            onClick={() => setSelected(index)}
                            className={cn(
                                "h-12 justify-start rounded-xl px-2 text-xs min-[400px]:px-3 min-[400px]:text-sm md:h-14 md:gap-3 md:px-4 md:text-base md:[&_svg]:size-5",
                                selected === index
                                    ? "bg-secondary text-primary hover:bg-secondary hover:text-primary"
                                    : "bg-muted/60 text-muted-foreground md:bg-transparent",
                            )}
                        >
                            <Icon />
                            {title}
                            <ChevronRight
                                className={cn(
                                    "ml-auto hidden",
                                    selected === index && "md:block",
                                )}
                            />
                        </Button>
                    ))}
                </div>
                <div
                    id="tool-panel"
                    className="rounded-3xl bg-gradient-to-br from-secondary to-muted p-5 sm:p-8 lg:p-10"
                >
                    <div aria-live="polite" aria-atomic="true">
                        <h3 className="text-2xl font-semibold tracking-[-.04em] sm:text-3xl">
                            {category.heading}
                        </h3>
                        <p className="mt-2 max-w-[57ch] leading-[1.7] text-muted-foreground max-md:text-[15px]">
                            {category.description}
                        </p>
                    </div>
                    <div
                        className={cn(
                            "mt-6 grid grid-cols-2 gap-3 lg:mt-8 lg:gap-4",
                            category.skills.length > 4 && "sm:grid-cols-3",
                        )}
                    >
                        {category.skills.map(({ name, url, icon: Icon }) => (
                            <a
                                key={name}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-border/60 bg-card px-1 py-4 text-center text-sm font-medium tracking-tight transition-colors hover:border-primary/60 hover:text-primary lg:min-h-28 lg:text-base"
                            >
                                <ArrowUpRight className="absolute right-3 top-3 size-3.5 text-muted-foreground/60 group-hover:text-primary" />
                                <Icon
                                    className={cn(
                                        "size-8 lg:size-9",
                                        name === "Next.js" && "dark:invert",
                                    )}
                                    aria-hidden="true"
                                />
                                {name}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
