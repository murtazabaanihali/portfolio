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
        hydrateRoot(
            share,
            <CopyLink
                url={
                    document.querySelector<HTMLLinkElement>(
                        'link[rel="canonical"]',
                    )!.href
                }
            />,
        );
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
