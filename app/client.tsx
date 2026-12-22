import { createRoot, hydrateRoot } from "react-dom/client";
import { Navigation } from "@/components/navigation";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";
import "@/styles/blog.css";

const path = location.pathname;
const nav = document.getElementById("navigation")!;
createRoot(nav).render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <Navigation pathname={path} />
    </ThemeProvider>,
);

const content = document.getElementById("content")!;
const payload = document.getElementById("page-data");
const share = content.querySelector("[data-share]");
const toolbar = document.getElementById("policy-toolbar");

async function start() {
    if (payload) {
        const initial = JSON.parse(payload.textContent!);
        if (path === "/blog") {
            const { default: Blog } = await import("./blog");
            createRoot(content).render(<Blog initial={initial} />);
        } else if (path === "/projects") {
            const { default: Projects } = await import("@/components/projects");
            createRoot(content).render(
                <main className="min-h-screen pt-40 md:pt-52 pb-20">
                    <Projects catalog={initial} />
                </main>,
            );
        } else {
            const { default: ProjectDetail } =
                await import("@/components/project-detail");
            createRoot(content).render(
                <main className="min-h-screen pt-24 pb-20">
                    <ProjectDetail project={initial} />
                </main>,
            );
        }
    } else if (share) {
        const { CopyLink } = await import("@/components/blog/copy-link");
        createRoot(share).render(
            <CopyLink
                url={
                    document.querySelector<HTMLLinkElement>(
                        'link[rel="canonical"]',
                    )!.href
                }
            />,
        );
        // Delegated copy button handler for edge-rendered fenced code blocks.
        content.addEventListener("click", async (event) => {
            const target = (event.target as Element | null)?.closest<HTMLButtonElement>(
                "[data-copy-code]",
            );
            if (!target) return;
            const code = target
                .closest(".code-block")
                ?.querySelector("pre code")?.textContent;
            if (!code) return;
            try {
                await navigator.clipboard.writeText(code);
                target.textContent = "Copied";
                target.dataset.copied = "true";
                window.setTimeout(() => {
                    target.textContent = "Copy";
                    delete target.dataset.copied;
                }, 1800);
            } catch {
                /* clipboard unavailable — no-op */
            }
        });
        // Highlight the active section in the sticky desktop Table of Contents.
        const tocLinks = Array.from(
            content.querySelectorAll<HTMLAnchorElement>("[data-toc-link]"),
        );
        if (tocLinks.length > 0 && "IntersectionObserver" in window) {
            const byId = new Map<string, HTMLAnchorElement>();
            const targets: Element[] = [];
            for (const link of tocLinks) {
                const id = link.dataset.tocLink;
                if (!id) continue;
                const heading = document.getElementById(id);
                if (heading) {
                    byId.set(id, link);
                    targets.push(heading);
                }
            }
            const setActive = (id: string) => {
                for (const [key, link] of byId) {
                    if (key === id) {
                        link.setAttribute("aria-current", "location");
                        link.dataset.active = "true";
                    } else {
                        link.removeAttribute("aria-current");
                        delete link.dataset.active;
                    }
                }
            };
            const observer = new IntersectionObserver(
                (entries) => {
                    const visible = entries
                        .filter((e) => e.isIntersecting)
                        .sort(
                            (a, b) =>
                                a.boundingClientRect.top -
                                b.boundingClientRect.top,
                        );
                    if (visible[0]?.target.id) {
                        setActive(visible[0].target.id);
                    }
                },
                { rootMargin: "-18% 0px -70% 0px", threshold: 0 },
            );
            for (const target of targets) observer.observe(target);
        }
    } else if (toolbar) {
        const { PolicyToolbar } =
            await import("@/components/policies/policy-toolbar");
        hydrateRoot(toolbar, <PolicyToolbar />);
    } else if (path === "/") {
        const { default: Home } = await import("./home");
        hydrateRoot(content, <Home />);
    }
}

void start();
