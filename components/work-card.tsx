import { ArrowUpRight } from "lucide-react";
import { trackUmamiEvent } from "@/lib/analytics";
import { cn, getImageFullURL } from "@/lib/utils";

const lavender = "bg-[linear-gradient(145deg,#adbafa,#d7c7ff)]";
const blue = "bg-[linear-gradient(145deg,#d2eeff,#70aaca)]";
const pink = "bg-[linear-gradient(145deg,#ffdde8,#c790e9)]";
const previewGradients = new Map([
    ["ireplyy-social-automation-tool", lavender],
    ["dhesend", blue],
    ["dhegen", pink],
    ["hush", pink],
]);
const defaultGradients =
    "bg-[linear-gradient(125deg,#d4faeb,#64bbab)] group-[:nth-child(4n+2)]:bg-[linear-gradient(145deg,#adbafa,#d7c7ff)] group-[:nth-child(4n+3)]:bg-[linear-gradient(145deg,#d2eeff,#70aaca)] group-[:nth-child(4n)]:bg-[linear-gradient(145deg,#ffdde8,#c790e9)]";

interface WorkCardProps {
    slug: string;
    title: string;
    image: string;
    description: string;
    stack: string;
    heading?: "h2" | "h3";
}

export function WorkCard({
    slug,
    title,
    image,
    description,
    stack,
    heading: Heading = "h3",
}: WorkCardProps) {
    return (
        <a
            className="group min-w-0 [overflow-wrap:anywhere]"
            href={`/projects/${slug}`}
            onClick={() =>
                trackUmamiEvent(`Project Clicked: ${slug}`, { title, slug })
            }
        >
            <div
                className={cn(
                    "overflow-hidden rounded-[22px] px-[7%] py-[8%]",
                    previewGradients.get(slug) ?? defaultGradients,
                )}
            >
                <img
                    className="aspect-[2] w-full rounded-[9px] object-cover object-top shadow-[0_12px_32px_#0c0e2240] transition-transform [transition-duration:550ms] [transition-timing-function:cubic-bezier(0.2,0.8,0.3,1)] group-hover:scale-[1.045] motion-reduce:transition-none"
                    loading="lazy"
                    src={getImageFullURL(image)}
                    width="1200"
                    height="600"
                    alt=""
                />
            </div>
            <Heading className="mb-2 mt-5 flex items-center justify-between gap-4 text-[clamp(23px,2vw,32px)] font-semibold leading-tight tracking-[-0.045em] group-hover:text-primary">
                <span className="line-clamp-2">{title}</span>
                <ArrowUpRight className="shrink-0" />
            </Heading>
            <p className="line-clamp-3 max-w-[57ch] leading-[1.7] text-muted-foreground">
                {description}
            </p>
            {stack && (
                <span className="mt-[15px] block text-sm font-[550]">
                    {stack}
                </span>
            )}
        </a>
    );
}
