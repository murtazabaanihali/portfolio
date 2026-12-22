import { Card, CardContent } from "@/components/ui/card";
import { SkillsGrid } from "@/components/skills-grid";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getImageFullURL } from "@/lib/utils";
import { ABOUT_SECTION_BADGES } from "@/components/constant";

function ProfileCard({ compact = false }: { compact?: boolean }) {
    return (
        <Card
            className={
                compact
                    ? "max-w-xs mx-auto flex items-center justify-center"
                    : "aspect-square flex items-center justify-center"
            }
        >
            <CardContent
                className={
                    compact
                        ? "flex flex-col items-center justify-center gap-3 p-5 text-center"
                        : "flex flex-col items-center justify-center gap-4 p-8 text-center"
                }
            >
                <Avatar
                    className={
                        compact
                            ? "size-36 sm:size-40"
                            : "size-48 sm:size-56 md:size-64"
                    }
                >
                    <AvatarImage
                        src={getImageFullURL("profile-pic.jpeg")}
                        alt="Murtaza Baanihali"
                    />
                    <AvatarFallback
                        className={
                            compact
                                ? "text-3xl font-bold"
                                : "text-4xl font-bold"
                        }
                    >
                        MB
                    </AvatarFallback>
                </Avatar>
                <p
                    className={
                        compact
                            ? "text-muted-foreground font-medium text-sm"
                            : "text-muted-foreground font-medium text-sm sm:text-base"
                    }
                >
                    Professional Full-Stack Developer
                </p>
            </CardContent>
        </Card>
    );
}

export function AboutSection() {
    return (
        <section id="about" className="py-12 sm:py-16 md:py-20">
            <div className="container mx-auto px-4">
                <div className="text-center mb-8 sm:mb-12 md:mb-16">
                    <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-2.5 sm:mb-4">
                        About Me
                    </h2>
                    <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
                        I love building digital experiences that truly help
                        people.
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-8 md:gap-12 items-center max-w-6xl mx-auto mb-14 sm:mb-24 md:mb-32">
                    <div className="order-2 md:order-1 hidden md:block">
                        <ProfileCard />
                    </div>

                    <div className="order-1 md:order-2 space-y-5 sm:space-y-8">
                        <div>
                            <h3 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6 text-center md:text-left">
                                Hello, I&apos;m Murtaza! 👋
                            </h3>
                            <div className="md:hidden mb-5">
                                <ProfileCard compact />
                            </div>
                            <div className="space-y-3 sm:space-y-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
                                <p className="text-foreground">
                                    I&apos;m Murtaza, a full‑stack developer who
                                    turns ideas into shipped products. I build
                                    for web and mobile with a focus on
                                    performance, accessibility, and a clean user
                                    experience.
                                </p>
                                <p>
                                    I work end‑to‑end—scoping, UX, code,
                                    testing, and launch. I prefer pragmatic
                                    choices, thoughtful defaults, and clear,
                                    maintainable code. If you&apos;re exploring
                                    a new idea or growing an existing product, I
                                    can help.
                                </p>
                                <p className="[&>a]:font-medium [&>a]:text-foreground [&>a]:underline [&>a]:underline-offset-4">
                                    I am also founder of{" "}
                                    <a
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        href="https://thesis.dhem.io/"
                                    >
                                        Thesis Maker
                                    </a>
                                    ,{" "}
                                    <a
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        href="https://ireplyy.dhem.io/"
                                    >
                                        iReplyy
                                    </a>
                                    ,{" "}
                                    <a
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        href="https://dhesend.vercel.app/"
                                    >
                                        Dhesend
                                    </a>
                                    ,{" "}
                                    <a
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        href="https://dhegen.dhem.io/"
                                    >
                                        DheGEN
                                    </a>{" "}
                                    , and many other projects — each built to
                                    solve real problems I&apos;ve seen.
                                    It&apos;s rewarding to ship tools that
                                    people actually use.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1 sm:pt-2">
                            {ABOUT_SECTION_BADGES.map((badge, index) => (
                                <Badge key={index} variant="secondary">
                                    {badge}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="text-center mb-8 sm:mb-12 md:mb-16">
                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight mb-2 sm:mb-3">
                            Technologies I Work With
                        </h3>
                        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
                            Here are the modern technologies and tools I use to
                            build great applications.
                        </p>
                    </div>
                    <SkillsGrid />
                </div>
            </div>
        </section>
    );
}
