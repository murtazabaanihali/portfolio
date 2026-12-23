import { Monogram } from "@/components/monogram";
import { Button } from "@/components/ui/button";
import { SOCIAL_LINKS } from "@/components/constant";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { siteWidth } from "@/lib/layout-classes";

export function Footer() {
    return (
        <footer className="border-t bg-muted/70">
            <div className={`${siteWidth} py-10 md:py-14`}>
                <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                    <a className="flex w-fit items-center gap-4" href="/">
                        <Monogram />
                        <span className="border-l pl-4 font-semibold tracking-tight">
                            Murtaza Baanihali
                            <small className="block font-normal text-muted-foreground">
                                Senior Full-Stack Developer &amp; Founder
                            </small>
                        </span>
                    </a>
                    <nav
                        className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium"
                        aria-label="Footer menu"
                    >
                        {NAVIGATION_ITEMS.map(({ href, name }) => (
                            <a
                                key={href}
                                className="hover:text-primary"
                                href={href}
                            >
                                {name}
                            </a>
                        ))}
                    </nav>
                    <div className="flex flex-wrap gap-2">
                        {SOCIAL_LINKS.map(({ title, icon: Icon, link }) => (
                            <Button
                                key={title}
                                asChild
                                variant="outline"
                                size="icon"
                                data-umami-event={title}
                            >
                                <a
                                    href={link}
                                    aria-label={title}
                                    title={title}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Icon className="size-4" />
                                </a>
                            </Button>
                        ))}
                    </div>
                </div>
                <div className="mt-8 flex flex-wrap justify-between gap-4 border-t pt-6 text-sm text-muted-foreground">
                    <span>© {new Date().getFullYear()} Murtaza Baanihali</span>
                    <nav aria-label="Legal" className="flex gap-5">
                        <a href="/privacy" className="hover:text-primary">
                            Privacy Policy
                        </a>
                        <a href="/terms" className="hover:text-primary">
                            Terms of Service
                        </a>
                    </nav>
                </div>
            </div>
        </footer>
    );
}
