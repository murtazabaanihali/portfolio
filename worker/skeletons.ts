import type { Posts, Project } from "../lib/api";
import { xml } from "../lib/blog/public";

const skel = (cls: string) =>
    `<div class="rounded-md bg-muted motion-safe:animate-pulse ${cls}"></div>`;

export function link(path: string, title: string, description: string) {
    return `<article class="py-4"><h2 class="font-serif text-xl"><a href="${xml(path)}">${xml(title)}</a></h2>
        <p class="text-muted-foreground">${xml(description)}</p></article>`;
}

export function blogSkeleton(
    posts: Posts,
    description: string,
    filtered: boolean,
    links: string,
) {
    const showFeatured = !filtered && posts.page === 1 && posts.data.length > 0;
    const rowCount = Math.min(
        Math.max(posts.data.length - (showFeatured ? 1 : 0), 2),
        4,
    );
    const navWidths = [
        "w-12 md:w-10",
        "w-20 md:w-24",
        "w-28 md:w-32",
        "w-24 md:w-28",
        "w-20 md:w-24",
        "w-16 md:w-20",
        "w-28 md:w-36",
        "w-32 md:w-40",
        "w-20 md:w-24",
    ];
    const nav = navWidths
        .map((w) => skel(`h-7 md:h-9 shrink-0 rounded-full md:rounded-md ${w}`))
        .join("");
    const featured = showFeatured
        ? `<div class="rounded-lg border bg-card overflow-hidden">
            <div class="grid md:grid-cols-2">
                <div class="aspect-[16/10] sm:aspect-video md:aspect-auto md:min-h-[300px] bg-muted motion-safe:animate-pulse"></div>
                <div class="flex flex-col justify-center p-5 sm:p-7 md:p-10">
                    ${skel("h-5 w-16 rounded-full")}
                    ${skel("mt-2.5 h-3.5 w-32 sm:mt-3 sm:h-4")}
                    ${skel("mt-3 h-7 w-4/5 sm:mt-4 sm:h-8")}
                    ${skel("mt-2.5 h-3.5 w-full sm:mt-3 sm:h-4")}
                    ${skel("mt-2 h-3.5 w-2/3 sm:h-4")}
                </div>
            </div>
        </div>`
        : "";
    const rows = Array.from(
        { length: rowCount },
        () => `<li class="flex items-start gap-3.5 border-b border-border/60 pb-4 sm:gap-6 sm:pb-6 last:border-b-0">
            ${skel("size-16 shrink-0 rounded-lg sm:size-24")}
            <div class="w-full space-y-2">
                ${skel("h-3 w-28")}
                ${skel("h-5 w-3/4 sm:h-6")}
                ${skel("h-3.5 w-full sm:h-4")}
            </div>
        </li>`,
    ).join("");
    return `<main class="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pb-24 sm:pt-28 md:px-8">
        <header class="pb-6 sm:pb-8">
            <h1 class="font-serif text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl">Notes from building software.</h1>
            <p class="mt-3 max-w-2xl text-sm text-muted-foreground sm:mt-4 sm:text-base md:mt-4 md:text-lg">${xml(description)}</p>
        </header>
        <div class="mb-6 h-px w-full shrink-0 bg-border sm:mb-10" aria-hidden="true"></div>
        <div class="grid gap-6 sm:gap-8 md:gap-10 md:grid-cols-[260px_minmax(0,1fr)]">
            <aside class="w-full min-w-0" aria-hidden="true">
                <div class="rounded-lg border bg-card min-w-0 p-3 md:sticky md:top-28">
                    ${skel("mb-2 h-9 w-full")}
                    <div class="-mx-3 flex gap-1.5 overflow-hidden px-3 pb-1 pt-0.5 md:mx-0 md:flex-col md:gap-1 md:px-0 md:pb-0 md:pt-0">${nav}</div>
                </div>
            </aside>
            <div role="status" aria-label="Loading articles" class="min-w-0 space-y-8 sm:space-y-10">
                <span class="sr-only">Loading articles…</span>
                ${featured}
                <div class="flex items-center gap-3 sm:gap-4">
                    ${skel("h-3.5 w-24 sm:h-4")}
                    <div class="h-px flex-1 bg-muted motion-safe:animate-pulse"></div>
                </div>
                <ol class="space-y-4 sm:space-y-6">${rows}</ol>
            </div>
        </div>
        <noscript>${links}</noscript>
    </main>`;
}

export function projectsSkeleton(data: Project[], links: string) {
    const count = Math.min(Math.max(data.length, 3), 6);
    const pills = [
        "w-28",
        "w-20",
        "w-24",
        "w-16",
        "w-28",
        "w-14",
        "w-14",
    ]
        .map((w) => skel(`h-9 ${w}`))
        .join("");
    const cards = Array.from(
        { length: count },
        () => `<div class="rounded-lg border bg-card shadow-sm h-full overflow-hidden flex flex-col">
            <div class="aspect-video bg-muted motion-safe:animate-pulse"></div>
            <div class="flex flex-col space-y-1.5 p-6 flex-1 pb-3">
                ${skel("h-6 w-2/3")}
                ${skel("h-4 w-full mt-2")}
                ${skel("h-4 w-4/5")}
            </div>
            <div class="p-6 pt-0 flex flex-wrap gap-1.5">
                ${skel("h-5 w-14 rounded-full")}
                ${skel("h-5 w-16 rounded-full")}
                ${skel("h-5 w-12 rounded-full")}
            </div>
        </div>`,
    ).join("");
    return `<main class="min-h-screen pt-40 md:pt-52 pb-20">
        <div class="container mx-auto px-4 max-w-6xl">
            <div class="text-center mb-16">
                <h1 class="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight mb-4">My Projects</h1>
                <p class="text-base sm:text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
                    A collection of projects showcasing my expertise in full-stack development, from web applications to mobile solutions and AI-powered platforms.
                </p>
                <div class="flex flex-wrap justify-center gap-2 mb-8" aria-hidden="true">${pills}</div>
            </div>
            <div role="status" aria-label="Loading projects" class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <span class="sr-only">Loading projects…</span>
                ${cards}
            </div>
            <noscript>${links}</noscript>
        </div>
    </main>`;
}

export function projectDetailSkeleton(
    project: Project,
    image: string,
    overview: string,
) {
    const badges = Array.from(
        { length: Math.min(Math.max(project.techStack.length, 3), 8) },
        (_, i) => skel(`h-6 rounded-full ${i % 2 === 0 ? "w-16" : "w-20"}`),
    ).join("");
    const linkButtons = [
        project.liveUrl?.startsWith("https://"),
        project.githubUrl?.startsWith("https://"),
    ].filter(Boolean).length;
    const buttons = Array.from({ length: linkButtons }, () =>
        skel("h-10 w-full"),
    ).join("");
    return `<main class="min-h-screen pt-24 pb-20">
        <div class="container mx-auto px-4 max-w-4xl">
            <div class="mt-12">
                <a href="/projects" class="inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium h-9 rounded-md px-3 mb-4 -ml-3 text-muted-foreground hover:text-foreground">
                    ← Back to Projects
                </a>
            </div>
            <div class="mb-8">
                <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-3">${xml(project.title)}</h1>
                <p class="text-lg sm:text-xl text-muted-foreground">${xml(project.shortDescription)}</p>
            </div>
            <div role="status" aria-label="Loading project details">
                <span class="sr-only">Loading project details…</span>
                <div class="mb-12">
                    <div class="rounded-lg border bg-card overflow-hidden aspect-[2]">
                        <div class="size-full bg-muted motion-safe:animate-pulse"></div>
                    </div>
                </div>
                <div class="grid lg:grid-cols-3 gap-8">
                    <div class="lg:col-span-2 rounded-lg border bg-card shadow-sm p-6 space-y-4">
                        ${skel("h-6 w-40")}
                        <div class="space-y-2.5 pt-2">
                            ${skel("h-4 w-full")}
                            ${skel("h-4 w-full")}
                            ${skel("h-4 w-11/12")}
                            ${skel("h-4 w-4/5")}
                            ${skel("h-4 w-2/3")}
                        </div>
                    </div>
                    <div class="space-y-6">
                        <div class="rounded-lg border bg-card shadow-sm p-6 space-y-4">
                            ${skel("h-6 w-28")}
                            <div class="flex flex-wrap gap-2">${badges}</div>
                        </div>
                        <div class="rounded-lg border bg-card shadow-sm p-6 space-y-3">
                            ${skel("h-6 w-16")}
                            ${buttons}
                        </div>
                    </div>
                </div>
            </div>
            <noscript>
                <img src="${xml(image)}" alt="${xml(project.title)}" class="w-full aspect-video object-contain">
                <p class="my-6">${overview}</p>
                <p>${xml(project.techStack.join(", "))}</p>
            </noscript>
        </div>
    </main>`;
}
