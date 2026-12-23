import { ArrowRight } from "lucide-react";
import { WorkCard } from "@/components/work-card";
import { homeLink, homeSection } from "@/components/home-classes";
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
        title: "DheGEN",
        slug: "dhegen",
        image: "dhegen/dhegen-hero.png",
        description:
            "Six creative AI tools for web and Android, with background workers handling image and video generation.",
        stack: "Capacitor · BullMQ · Redis",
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
        </section>
    );
}
