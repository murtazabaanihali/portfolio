"use client";

import { ArrowUpRight, Menu } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Monogram } from "@/components/monogram";
import { siteWidth } from "@/lib/layout-classes";

function MobileMenu({ activeHref }: { activeHref?: string }) {
    const [isOpen, setIsOpen] = useState(false);
    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open menu"
                    className="hover:bg-[#819ab422] md:hidden [&_svg]:size-[19px]"
                >
                    <Menu className="size-5" />
                </Button>
            </SheetTrigger>
            <SheetContent
                side="right"
                className="w-[280px]"
                aria-describedby={undefined}
            >
                <SheetTitle className="sr-only">Navigation</SheetTitle>
                <div className="flex flex-col space-y-2 mt-8">
                    {NAVIGATION_ITEMS.map((item) => {
                        const active = item.href === activeHref;
                        return (
                            <Button
                                key={item.name}
                                asChild
                                variant={active ? "secondary" : "ghost"}
                                className="w-full justify-start text-base transition-colors duration-200"
                                onClick={() => setIsOpen(false)}
                            >
                                <a
                                    href={item.href}
                                    aria-current={active ? "page" : undefined}
                                >
                                    {item.name}
                                </a>
                            </Button>
                        );
                    })}
                </div>
            </SheetContent>
        </Sheet>
    );
}

export function Navigation({
    pathname,
    hash = "",
}: {
    pathname: string;
    hash?: string;
}) {
    const activeHref = NAVIGATION_ITEMS.find(({ href }) => {
        if (pathname === "/") {
            return href === (hash === "#work" ? "/projects" : "/" + hash);
        }
        return pathname === href || pathname.startsWith(href + "/");
    })?.href;

    const [scrolled, setScrolled] = useState(false);
    useEffect(() => {
        const update = () => setScrolled(window.scrollY > 32);
        update();
        window.addEventListener("scroll", update, { passive: true });
        return () => window.removeEventListener("scroll", update);
    }, []);

    return (
        <header
            className={cn(
                "fixed inset-x-0 top-0 transition-[background,box-shadow] [transition-duration:250ms] [transition-timing-function:ease] motion-reduce:transition-none motion-reduce:[&_*]:!transition-none",
                scrolled &&
                    "bg-muted/[0.86] shadow-[0_1px_0_hsl(var(--foreground)/0.09)] backdrop-blur-[18px]",
            )}
        >
            <nav
                className={cn(
                    siteWidth,
                    "flex h-[70px] items-center justify-between transition-[height] duration-300 [transition-timing-function:ease]",
                    scrolled ? "md:h-[72px]" : "md:h-[clamp(86px,11svh,110px)]",
                )}
                aria-label="Primary navigation"
            >
                <a href="/" className="text-foreground max-md:[&_svg]:w-12">
                    <Monogram />
                </a>
                <div className="absolute left-1/2 hidden -translate-x-1/2 gap-[clamp(16px,2.4vw,42px)] md:flex">
                    {NAVIGATION_ITEMS.map(({ name, href }) =>
                        href === "/#contact" ? null : (
                            <a
                                key={href}
                                href={href}
                                className="relative px-1 py-[7px] text-[15px] font-medium tracking-[-0.02em] text-muted-foreground hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:after:absolute aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:left-1/2 aria-[current=page]:after:size-[5px] aria-[current=page]:after:-translate-x-1/2 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-primary"
                                aria-current={
                                    href === activeHref ? "page" : undefined
                                }
                            >
                                {name}
                            </a>
                        ),
                    )}
                </div>
                <div className="flex items-center gap-[18px] max-[901px]:gap-1.5 max-md:-mr-2">
                    <ThemeToggle className="hover:bg-[#819ab422] [&_svg]:size-[19px]" />
                    <a
                        className="flex items-center gap-2.5 rounded-full bg-foreground px-5 py-3 text-sm font-[550] tracking-[-0.015em] text-background transition-[background,color,transform,box-shadow] duration-200 [transition-timing-function:ease] hover:-translate-y-0.5 max-md:gap-1.5 max-md:px-[15px] max-md:py-2.5 max-md:text-[13px]"
                        href="/#contact"
                    >
                        Let’s talk <ArrowUpRight size={17} />
                    </a>
                    <MobileMenu activeHref={activeHref} />
                </div>
            </nav>
        </header>
    );
}
