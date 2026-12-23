import {
    ArrowDown,
    ArrowUpRight,
    Download,
    Linkedin,
    Mail,
    MapPin,
} from "lucide-react";
import { GitHubDark, XDark } from "developer-icons";

import type { CSSProperties } from "react";
import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/components/constant";
import { homeButton, homeLocation } from "@/components/home-classes";
import { siteWidth } from "@/lib/layout-classes";
import { cn, getImageFullURL } from "@/lib/utils";

const themeTransition =
    "motion-safe:transition-colors motion-safe:[transition-duration:400ms] motion-safe:[transition-timing-function:ease]";

const profileIcons = new Map<string, typeof GitHubDark | typeof Linkedin>([
    ["Github", GitHubDark],
    ["Linkedin", Linkedin],
    ["Twitter", XDark],
]);

export function ResumeLink() {
    return (
        <Button
            asChild
            variant="outline"
            className={cn(
                homeButton,
                "border-foreground/[0.24] bg-background/25 text-foreground shadow-none hover:bg-muted hover:text-foreground",
            )}
        >
            <a
                href={getImageFullURL(
                    "0001-Murtaza-Baanihali-Resume-Final.pdf",
                )}
                target="_blank"
                rel="noopener noreferrer"
            >
                <Download /> Résumé
            </a>
        </Button>
    );
}

// Day and night grades of a composite using Unsplash photos:
// https://images.unsplash.com/photo-1506905925346-21bda4d32df4 (mountains)
// https://images.unsplash.com/photo-1519904981063-b0cf448d479e (rock)
// https://images.unsplash.com/photo-1491555103944-7c647fd857e6 (hiker)
function Landscape() {
    return (
        <div
            className={cn(
                "absolute inset-0 -z-[1] bg-[image:var(--summit)] bg-[length:100%_100%] bg-right-bottom bg-no-repeat",
                "before:pointer-events-none before:absolute before:inset-0 before:bg-[image:linear-gradient(90deg,hsl(var(--night-sky))_20%,hsl(var(--night-sky)/0.4)_44%,transparent_58%),var(--night)] before:bg-right-bottom before:bg-no-repeat before:opacity-0 before:[background-size:inherit] dark:before:opacity-100 motion-safe:before:transition-opacity motion-safe:before:[transition-duration:550ms] motion-safe:before:ease-in-out",
                "max-md:top-auto max-md:h-[min(101vw,565px)] max-md:bg-[length:auto_100%] max-md:[mask-image:linear-gradient(transparent,black_26%)] max-md:before:bg-[image:var(--night)]",
                "md:max-[1051px]:left-[-5%] md:max-[1051px]:right-[-10%] md:max-[1051px]:top-[10%] md:max-[1051px]:[mask-image:linear-gradient(transparent,black_24%)]",
                "min-[2100px]:left-1/2 min-[2100px]:right-auto min-[2100px]:w-[2100px] min-[2100px]:-translate-x-1/2 min-[2100px]:[mask-image:linear-gradient(90deg,transparent,black_10%_90%,transparent)]",
            )}
            aria-hidden="true"
            style={
                {
                    "--summit": `url("${getImageFullURL("summit.webp?v=04ec2d56")}")`,
                    "--night": `url("${getImageFullURL("night.webp?v=46eacdc0")}")`,
                } as CSSProperties
            }
        >
            <svg
                className="absolute left-[53%] top-[23%] w-[14%] -rotate-[14deg] opacity-80 motion-safe:animate-glide max-md:left-[10%] max-md:top-[27%] max-md:w-1/4 md:max-[1051px]:left-[52%]"
                viewBox="0 0 220 100"
                fill="currentColor"
            >
                <path
                    id="swift"
                    d="M0 2Q6 1 10 6Q13 1 22 0Q14 3 11 9L9 9Q6 5 0 2Z"
                />
                <use
                    href="#swift"
                    transform="translate(47 31) rotate(12) scale(.72)"
                />
                <use
                    href="#swift"
                    transform="translate(82 15) rotate(-12) scale(.56)"
                />
                <use
                    href="#swift"
                    transform="translate(105 48) rotate(-9) scale(.86)"
                />
                <use
                    href="#swift"
                    transform="translate(163 27) rotate(18) scale(.46)"
                />
                <use
                    href="#swift"
                    transform="translate(200 56) rotate(4) scale(.38)"
                />
            </svg>
        </div>
    );
}

export function HeroSection() {
    return (
        <section
            className={cn(
                "relative isolate overflow-hidden bg-[linear-gradient(#e2f0ff,#fcfcfa_68%,#ebf3fd)] [--night-sky:221_68%_7%] max-md:bg-[linear-gradient(#e0efff,#f8fbff_48%,#eaf4ff)]",
                "before:pointer-events-none before:absolute before:inset-0 before:-z-[2] before:bg-[hsl(var(--night-sky))] before:opacity-0 dark:before:opacity-100 motion-safe:before:transition-opacity motion-safe:before:[transition-duration:550ms] motion-safe:before:ease-in-out",
                themeTransition,
            )}
        >
            <Landscape />
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 -z-[1] h-28 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-transparent md:hidden"
            />
            <div
                className={cn(
                    siteWidth,
                    "pt-[104px] max-md:flex max-md:min-h-svh max-md:flex-col max-md:pb-[max(20px,env(safe-area-inset-bottom))] md:grid md:min-h-[clamp(710px,100svh,max(770px,69vw))] md:grid-rows-[1fr_auto] md:pb-[clamp(32px,5.5svh,64px)] md:pt-[clamp(100px,13svh,140px)] md:max-[1051px]:pt-[105px] min-[2100px]:min-h-[clamp(940px,100svh,1240px)]",
                )}
            >
                <div className="max-md:pb-[min(44vw,250px)] md:self-center md:pb-[46px] md:pt-[30px] motion-safe:[&>*]:animate-hero-arrive">
                    <a
                        href="#contact"
                        className={cn(
                            "inline-flex items-center gap-3 text-sm font-medium tracking-[-0.015em] text-muted-foreground hover:text-primary max-md:text-[13px]",
                            themeTransition,
                        )}
                    >
                        <span className="ml-1 size-[9px] rounded-full bg-[#16b477] shadow-[0_0_0_5px_#16b47720]" />
                        Available for new projects
                    </a>
                    <h1 className="-ml-[0.057em] mb-[clamp(22px,3svh,32px)] mt-[clamp(22px,3.2svh,35px)] text-[clamp(76px,min(8.25vw,13svh),136px)] font-[710] leading-[0.94] tracking-[-0.062em] [--hero-delay:55ms] max-[1101px]:text-[8.8vw] max-md:my-5 max-md:text-[min(17.6vw,91px)]">
                        Murtaza
                        <br />
                        Baanihali
                        <span className={`text-primary ${themeTransition}`}>
                            .
                        </span>
                    </h1>
                    <p className="text-[clamp(21px,2.05vw,32px)] font-[550] leading-[1.33] tracking-[-0.045em] [--hero-delay:110ms] max-[901px]:max-w-[18em] max-md:max-w-none max-md:text-[clamp(17px,4.95vw,25px)]">
                        Senior Full-Stack Developer{" "}
                        <span className={`text-primary ${themeTransition}`}>
                            &amp; Founder
                        </span>
                    </p>
                    <p
                        className={cn(
                            "mt-[15px] max-w-[min(41vw,29em)] text-[clamp(16px,1.28vw,20px)] leading-[1.65] tracking-[-0.013em] text-muted-foreground [--hero-delay:165ms] max-[1101px]:max-w-[42vw] max-md:mt-3 max-md:max-w-[32em] max-md:text-[15px] max-md:leading-[1.55]",
                            themeTransition,
                        )}
                    >
                        I build web and mobile products at Dhem, from AI tools
                        for medical researchers to email APIs for developers.
                    </p>
                    <div className="mt-[clamp(26px,4svh,42px)] flex items-center gap-[15px] [--hero-delay:220ms] max-md:mt-[23px] max-md:gap-2.5">
                        <Button asChild className={homeButton}>
                            <a href="#work">
                                View my work <ArrowUpRight />
                            </a>
                        </Button>
                        <ResumeLink />
                    </div>
                </div>
                <div className="flex items-center text-sm font-medium tracking-[-0.015em] [--hero-delay:275ms] motion-safe:animate-hero-arrive max-[901px]:text-xs max-md:mt-auto max-md:text-white max-[381px]:text-[11px]">
                    <div className="flex items-center gap-[22px] [&_a]:py-2 [&_a]:transition-colors [&_a]:duration-200 [&_a]:[transition-timing-function:ease] [&_a:hover]:text-primary [&_svg]:size-[21px] [&_.developer-icons_path]:fill-current [&_.lucide-linkedin]:fill-current max-[1101px]:gap-4 max-md:gap-3.5 max-md:[&_svg]:size-[18px]">
                        {SOCIAL_LINKS.map(({ title, link }) => {
                            const Icon = profileIcons.get(title);
                            return Icon ? (
                                <a
                                    key={title}
                                    href={link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={title}
                                    data-umami-event={title}
                                >
                                    <Icon aria-hidden="true" />
                                </a>
                            ) : null;
                        })}
                        <a
                            href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL}`}
                            aria-label="Email Murtaza"
                        >
                            <Mail />
                        </a>
                    </div>
                    <span
                        className={cn(
                            homeLocation,
                            "ml-7 border-l border-[#8696aa75] pl-[26px] max-[1101px]:ml-[18px] max-[1101px]:pl-[18px] max-md:ml-3.5 max-md:text-white max-md:gap-1 max-md:pl-3.5 max-[381px]:ml-[9px] max-[381px]:pl-[9px]",
                            themeTransition,
                        )}
                    >
                        <MapPin size={17} /> Jammu &amp; Kashmir, India
                    </span>
                    <a
                        href="#work"
                        className="group ml-auto hidden items-center gap-3 text-white md:flex"
                    >
                        Scroll to explore{" "}
                        <ArrowDown
                            size={16}
                            className="transition-transform [transition-duration:250ms] [transition-timing-function:ease] group-hover:translate-y-1"
                        />
                    </a>
                </div>
            </div>
        </section>
    );
}
