import { Plus } from "lucide-react";
import { ResumeLink } from "@/components/hero-section";
import {
    homeColumns,
    homeIntro,
    homeIntroText,
    homeSection,
} from "@/components/home-classes";
import { pageTitle, siteWidth } from "@/lib/layout-classes";
import { getImageFullURL } from "@/lib/utils";

const experience = [
    {
        name: "Dhem",
        role: "Full-Stack Developer",
        dates: "2026 — Present",
        detail: "I built the shared API for accounts, authentication and billing across Dhem products. For Badr, I implemented full-text search across more than 10 million records.",
    },
    {
        name: "Independent",
        role: "Freelance Developer",
        dates: "2023 — Present",
        detail: "I take client projects from the first scope to production. For Breathings, I built a React Native app and Django API with live audio, guided sessions and personal progress tracking.",
    },
    {
        name: "Product ventures",
        role: "Founder & Developer",
        dates: "2024 — 2026",
        detail: "I founded Dhesend, iReplyy and Thesis Maker. I wrote the email SDKs, integrated the social platforms and built a statistics engine for medical research.",
    },
];

export function AboutSection() {
    return (
        <section id="about" className={`${siteWidth} ${homeSection}`}>
            <h2 className={pageTitle}>
                About me<span>.</span>
            </h2>
            <div className={`${homeColumns} mt-[clamp(36px,4vw,64px)]`}>
                <div className={homeIntro}>
                    <img
                        className="aspect-square rounded-full object-cover"
                        src={getImageFullURL("profile-pic.jpeg")}
                        width="92"
                        height="92"
                        alt="Murtaza Baanihali"
                        loading="lazy"
                    />
                    <p className={homeIntroText}>
                        I’m a self-taught developer based in Jammu &amp;
                        Kashmir. I started coding in 2021 and taking on client
                        work in 2023. These days, I split my time between
                        building my own products and helping other founders ship
                        theirs.
                    </p>
                    <ResumeLink />
                </div>
                <div>
                    {experience.map(({ name, role, dates, detail }) => (
                        <details key={name} className="group border-t">
                            <summary className="flex cursor-pointer list-none items-center gap-5 py-[22px] hover:text-primary max-[901px]:gap-2.5 max-[381px]:flex-wrap [&::-webkit-details-marker]:hidden">
                                <span className="text-[21px] font-semibold tracking-[-0.03em] max-[901px]:text-lg">
                                    {name}
                                    <small className="block text-sm font-[450] tracking-[-0.01em] text-muted-foreground">
                                        {role}
                                    </small>
                                </span>
                                <time className="ml-auto text-sm font-[450] tracking-[-0.01em] text-muted-foreground max-[901px]:text-xs">
                                    {dates}
                                </time>
                                <Plus
                                    size={20}
                                    className="group-open:rotate-45"
                                />
                            </summary>
                            <p className="mb-6 max-w-[57ch] leading-[1.7] text-muted-foreground max-md:text-[15px]">
                                {detail}
                            </p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
