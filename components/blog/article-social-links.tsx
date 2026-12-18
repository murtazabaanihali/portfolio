import { SOCIAL_LINKS } from "@/components/constant";
import { cn } from "@/lib/utils";

const ARTICLE_SOCIAL_ORDER = ["Twitter", "Github", "Linkedin", "Instagram"];

const articleSocials = ARTICLE_SOCIAL_ORDER.flatMap((title) => {
    const social = SOCIAL_LINKS.find((item) => item.title === title);
    return social ? [social] : [];
});

export function ArticleSocialLinks({
    author,
    className,
}: {
    author: string;
    className?: string;
}) {
    if (articleSocials.length === 0) return null;

    return (
        <ul
            aria-label={`${author} on social media`}
            className={cn("flex items-center gap-1.5", className)}
        >
            {articleSocials.map((item) => (
                <li key={item.title}>
                    <a
                        href={item.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${item.title} (opens in a new tab)`}
                        data-umami-event={item.title}
                        className="group/social relative inline-flex size-8 items-center justify-center rounded-full border border-border/80 bg-background/60 text-muted-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground/25 hover:bg-accent hover:text-foreground hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0 motion-reduce:transform-none motion-reduce:transition-none"
                    >
                        <item.icon
                            aria-hidden="true"
                            className="size-4 transition-transform duration-200 group-hover/social:scale-110 motion-reduce:transform-none"
                        />
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -top-8 left-1/2 z-20 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-border bg-popover px-2 py-1 text-[11px] font-medium text-popover-foreground opacity-0 shadow-md transition-all duration-150 group-focus-visible/social:translate-y-0 group-focus-visible/social:opacity-100 group-hover/social:translate-y-0 group-hover/social:opacity-100 motion-reduce:transition-none sm:block"
                        >
                            {item.title}
                        </span>
                    </a>
                </li>
            ))}
        </ul>
    );
}
