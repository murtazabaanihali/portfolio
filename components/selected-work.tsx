import { ArrowRight } from "lucide-react";
import { WorkCard } from "@/components/work-card";
import { homeLink, homeSection } from "@/components/home-classes";
import { PROJECTS_INTRO } from "@/lib/constants";
import { pageTitle, siteWidth, workGrid } from "@/lib/layout-classes";

const work = [
    {
        title: "Thesis Maker",
        slug: "thesis-maker",
        image: "thesis-maker/thesis-maker-hero.png",
        description:
            "A workspace for medical postgrads that turns clinical data and PubMed research into a structured thesis.",
        stack: "Bun · Python · PostgreSQL",
    },
    {
        title: "iReplyy",
        slug: "ireplyy-social-automation-tool",
        image: "slide/hero-image.png",
        description:
            "One inbox for five social platforms, with event-driven automations that reply in under five seconds.",
        stack: "Next.js · Redis · Webhooks",
    },
    {
        title: "Dhesend",
        slug: "dhesend",
        image: "dhesend/dhesend-hero-dark.png",
        description:
            "A transactional email API with delivery tracking, domain verification and SDKs for Node.js and Python.",
        stack: "TypeScript · AWS SES · Lambda",
    },
    {
        title: "hush",
        slug: "hush",
        image: "hush/vault.webp",
        description:
            "An offline-first CLI and TUI password manager storing your vault in one encrypted file with zero metadata.",
        stack: "Rust · Argon2id · XChaCha20-Poly1305",
    },
];

export function SelectedWork() {
    return (
        <section id="work" className={`${siteWidth} ${homeSection}`}>
            <div className="flex items-center justify-between">
                <h2 className={`${pageTitle} max-[381px]:text-[30px]`}>
                    Selected work<span>.</span>
                </h2>
                <a
                    href="/projects"
                    className={`${homeLink} max-md:gap-1 max-md:text-sm`}
                >
                    All projects <ArrowRight size={18} />
                </a>
            </div>
            <div className={workGrid}>
                {work.map((item) => (
                    <WorkCard key={item.slug} {...item} />
                ))}
            </div>
            <a
                href="/projects"
                className="group mt-12 flex flex-col gap-5 rounded-[22px] border border-border/70 bg-gradient-to-br from-secondary/80 via-muted/70 to-card p-6 hover:border-primary/50 hover:shadow-[0_14px_34px_hsl(var(--primary)/0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:transition-[border-color,box-shadow,transform] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between sm:gap-8 sm:px-8 sm:py-7 md:mt-16 md:px-10 md:py-8"
            >
                <span className="min-w-0">
                    <span className="block text-[clamp(22px,2vw,28px)] font-semibold leading-tight tracking-[-0.04em] text-foreground transition-colors group-hover:text-primary">
                        Want to see more?
                    </span>
                    <span className="mt-1.5 block max-w-[54ch] text-sm leading-[1.6] text-muted-foreground sm:text-[15px]">
                        {PROJECTS_INTRO}
                    </span>
                </span>
                <span className="inline-flex h-12 shrink-0 items-center justify-center gap-2 self-start whitespace-nowrap rounded-full border border-border/80 bg-card px-6 text-sm font-[550] tracking-[-0.015em] text-foreground shadow-sm transition-[background-color,border-color,color,box-shadow] duration-200 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-[0_6px_18px_hsl(var(--primary)/0.2)] sm:self-center sm:text-[15px]">
                    View all projects
                    <ArrowRight
                        size={17}
                        aria-hidden="true"
                        className="shrink-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out motion-safe:group-hover:translate-x-1"
                    />
                </span>
            </a>
        </section>
    );
}
