import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SOCIAL_LINKS } from "@/components/constant";
import { NAVIGATION_ITEMS } from "@/lib/constants";

export function Footer() {
    return (
        <footer className="border-t border-border bg-card/40">
            <div className="container mx-auto px-4 py-8 sm:py-12 max-w-6xl">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6 sm:gap-8">
                    <div>
                        <a
                            href="/"
                            className="block text-lg font-bold tracking-tight text-foreground hover:text-foreground/80 transition-colors"
                        >
                            Murtaza Baanihali
                        </a>
                        <p className="text-muted-foreground mt-2 max-w-xs text-sm">
                            Full-stack developer &amp; founder.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-6 md:contents">
                        <nav
                            className="flex flex-col gap-1.5"
                            aria-label="Footer Menu"
                        >
                            <span className="text-xs uppercase text-muted-foreground font-semibold mb-1 tracking-wider">
                                Menu
                            </span>
                            {NAVIGATION_ITEMS.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {link.name}
                                </a>
                            ))}
                        </nav>

                        <nav
                            className="flex flex-col gap-1.5"
                            aria-label="Legal"
                        >
                            <span className="text-xs uppercase text-muted-foreground font-semibold mb-1 tracking-wider">
                                Legal
                            </span>
                            <a
                                href="/privacy"
                                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Privacy Policy
                            </a>
                            <a
                                href="/terms"
                                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                            >
                                Terms of Service
                            </a>
                        </nav>
                    </div>

                    <div>
                        <span className="text-xs uppercase text-muted-foreground font-semibold mb-2 block tracking-wider">
                            Connect
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                            {SOCIAL_LINKS.map((item, i) => (
                                <Button
                                    key={i}
                                    asChild
                                    variant="outline"
                                    size="icon"
                                    data-umami-event={item.title}
                                >
                                    <a
                                        href={item.link}
                                        title={item.title}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        <item.icon className="size-4" />
                                    </a>
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>

                <Separator className="my-6 sm:my-8" />

                <div className="flex flex-col sm:flex-row justify-between items-center gap-2 text-muted-foreground text-xs">
                    <span>
                        &copy; {new Date().getFullYear()} Murtaza Baanihali. All
                        rights reserved.
                    </span>
                    <span className="flex items-center gap-1">
                        Made with{" "}
                        <Heart className="size-3.5 text-red-500 fill-current" />{" "}
                        by me.
                    </span>
                </div>
            </div>
        </footer>
    );
}
