import { cp, copyFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";

// Stage an allowlist, never the server output directory (RSC, code and manifests).
const target = "build/worker-assets";
await rm(target, { recursive: true, force: true });
await cp(".open-next/assets", target, { recursive: true });
await mkdir(join(target, "projects"), { recursive: true });

const { routes } = await Bun.file(".next/prerender-manifest.json").json();
const pages = ["index", "blog", "projects", "terms", "privacy"];
for (const route of Object.keys(routes)) {
    if (/^\/projects\/[a-z0-9-]+$/.test(route)) pages.push(route.slice(1));
}
for (const page of pages) {
    await copyFile(`.next/server/app/${page}.html`, join(target, page + ".html"));
}
for (const file of ["projects.json", "robots.txt"]) {
    await copyFile(`.next/server/app/${file}.body`, join(target, file));
}
console.log(`Staged ${pages.length} HTML pages and project data for Cloudflare Static Assets`);
