"use client";

import { Menu } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { NAVIGATION_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const useIsomorphicLayoutEffect =
    typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface PillState {
    left: number;
    width: number;
    visible: boolean;
    animate: boolean;
}

export function Navigation({
    pathname,
    hash,
}: {
    pathname: string;
    hash?: string;
}) {
    const [localHash, setLocalHash] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const linksRef = useRef<HTMLDivElement>(null);
    const itemRefs = useRef<Map<string, HTMLAnchorElement>>(new Map());
    const hasMeasuredRef = useRef(false);
    const [pill, setPill] = useState<PillState>({
        left: 0,
        width: 0,
        visible: false,
        animate: false,
    });

    const currentHash = hash !== undefined ? hash : localHash;

    const isActive = (href: string) => {
        const full = pathname + currentHash;
        return (
            href === full ||
            (href === "/" && pathname === "/" && !currentHash) ||
            (href === "/blog" && pathname.startsWith("/blog/"))
        );
    };

    const activeHref = NAVIGATION_ITEMS.find((item) =>
        isActive(item.href),
    )?.href;

    useEffect(() => {
        if (hash !== undefined) return;
        const handleHash = () => setLocalHash(window.location.hash);
        handleHash();
        window.addEventListener("hashchange", handleHash);
        return () => window.removeEventListener("hashchange", handleHash);
    }, [hash]);

    useIsomorphicLayoutEffect(() => {
        const updatePill = (animate: boolean) => {
            const container = linksRef.current;
            const activeEl = activeHref
                ? itemRefs.current.get(activeHref)
                : undefined;
            if (!container || !activeEl) {
                setPill((prev) =>
                    prev.visible ? { ...prev, visible: false, animate } : prev,
                );
                return;
            }
            const nextLeft = activeEl.offsetLeft;
            const nextWidth = activeEl.offsetWidth;
            setPill((prev) => {
                if (
                    prev.visible &&
                    prev.left === nextLeft &&
                    prev.width === nextWidth
                ) {
                    return prev;
                }
                return {
                    left: nextLeft,
                    width: nextWidth,
                    visible: true,
                    animate,
                };
            });
            hasMeasuredRef.current = true;
        };

        updatePill(hasMeasuredRef.current);

        const container = linksRef.current;
        if (!container || typeof ResizeObserver === "undefined") return;
        const ro = new ResizeObserver(() => updatePill(false));
        ro.observe(container);
        document.fonts?.ready.then(() => updatePill(false)).catch(() => {});
        return () => ro.disconnect();
    }, [activeHref]);

    return (
        <header className="fixed top-4 left-1/2 -translate-x-1/2 z-40 w-full max-w-4xl px-4">
            <nav
                aria-label="Primary navigation"
                className="rounded-full border border-border bg-background/80 backdrop-blur-md shadow-sm"
            >
                <div className="flex items-center justify-between px-4 sm:px-6 py-2.5">
                    <a
                        href="/"
                        className="text-base sm:text-lg font-bold tracking-tight text-foreground transition-colors hover:text-foreground/80"
                    >
                        Murtaza Baanihali
                    </a>
                    <div className="hidden md:flex items-center gap-1">
                        <div
                            ref={linksRef}
                            className="relative flex items-center gap-1"
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "pointer-events-none absolute inset-y-0 left-0 rounded-md bg-secondary shadow-sm",
                                    pill.animate
                                        ? "nav-pill-glide"
                                        : "transition-opacity duration-150 motion-reduce:transition-none",
                                )}
                                style={{
                                    width: `${pill.width}px`,
                                    transform: `translateX(${pill.left}px)`,
                                    opacity: pill.visible ? 1 : 0,
                                }}
                            />
                            {NAVIGATION_ITEMS.map((item) => {
                                const active = item.href === activeHref;
                                return (
                                    <Button
                                        key={item.name}
                                        asChild
                                        variant="ghost"
                                        size="sm"
                                        className={cn(
                                            "relative z-10 transition-colors duration-200",
                                            active
                                                ? "text-foreground hover:bg-transparent hover:text-foreground"
                                                : "text-muted-foreground hover:text-foreground",
                                        )}
                                    >
                                        <a
                                            ref={(el) => {
                                                if (el) {
                                                    itemRefs.current.set(
                                                        item.href,
                                                        el,
                                                    );
                                                } else {
                                                    itemRefs.current.delete(
                                                        item.href,
                                                    );
                                                }
                                            }}
                                            href={item.href}
                                            aria-current={
                                                active ? "page" : undefined
                                            }
                                        >
                                            {item.name}
                                        </a>
                                    </Button>
                                );
                            })}
                        </div>
                        <div className="ml-1 pl-1 border-l border-border">
                            <ThemeToggle />
                        </div>
                    </div>
                    <div className="md:hidden flex items-center gap-1">
                        <ThemeToggle />
                        <Sheet open={isOpen} onOpenChange={setIsOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    aria-label="Open menu"
                                >
                                    <Menu className="size-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-[280px]">
                                <div className="flex flex-col space-y-2 mt-8">
                                    {NAVIGATION_ITEMS.map((item) => {
                                        const active = item.href === activeHref;
                                        return (
                                            <Button
                                                key={item.name}
                                                asChild
                                                variant={
                                                    active
                                                        ? "secondary"
                                                        : "ghost"
                                                }
                                                className="w-full justify-start text-base transition-colors duration-200"
                                                onClick={() => setIsOpen(false)}
                                            >
                                                <a
                                                    href={item.href}
                                                    aria-current={
                                                        active
                                                            ? "page"
                                                            : undefined
                                                    }
                                                >
                                                    {item.name}
                                                </a>
                                            </Button>
                                        );
                                    })}
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </nav>
        </header>
    );
}
