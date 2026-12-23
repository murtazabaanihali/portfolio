import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { defaultApi } from "@/lib/api";
import { siteUrl } from "@/lib/blog/config";
import { xml } from "@/lib/blog/public";
import { metadata } from "@/lib/seo";
import { getPolicyContent } from "@/lib/policy-utils";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { PolicyView } from "@/components/policies/policy-view";
import Home from "@/app/home";
import NotFound from "@/app/not-found";

const dir = "build/site";
const source = await Bun.file(dir + "/index.html").text();
const { ANALYTICS_URL, ANALYTICS_WEBSITE_ID } = process.env;
const analytics =
    ANALYTICS_URL && ANALYTICS_WEBSITE_ID
        ? `<script defer src="${xml(new URL("/x.js", ANALYTICS_URL).href)}" data-host-url="${xml(new URL(ANALYTICS_URL).origin)}" data-website-id="${xml(ANALYTICS_WEBSITE_ID)}"></script>`
        : "";
// Hash the actual Vite output so the pre-paint theme script needs no unsafe-inline.
const scripts = Array.from(source.matchAll(/<script>([\s\S]*?)<\/script>/g), ([, js]) =>
    "'sha256-" + new Bun.CryptoHasher("sha256").update(js).digest("base64") + "'",
);
const analyticsOrigin = analytics ? new URL(ANALYTICS_URL!).origin : "";
const apiOrigin = new URL(process.env.VITE_API_URL || defaultApi, siteUrl("/")).origin;
const securityHeaders = {
    "Content-Security-Policy": [
        "default-src 'self'",
        "base-uri 'none'",
        "object-src 'none'",
        "frame-ancestors 'none'",
        "form-action 'self'",
        "script-src 'self' " + [...scripts, analyticsOrigin].join(" ").trim(),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' https: data: blob:",
        "media-src 'self' https:",
        "connect-src 'self' " + [apiOrigin, analyticsOrigin].join(" ").trim(),
    ].join("; "),
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
};
const headers = await Bun.file("public/_headers").text();
const rules = Object.entries(securityHeaders).map(([k, v]) => "  " + k + ": " + v);
await Bun.write(dir + "/_headers", headers.replace("/*", ["/*", ...rules].join("\n")));
await Bun.write("build/policy.txt", JSON.stringify(securityHeaders));

function fillSlot(html: string, id: string, markup: string) {
    const slot = new RegExp(`(<div\\s+id="${id}"[^>]*>)\\s*</div>`);
    if (!slot.test(html)) throw new Error(`Missing empty prerender slot #${id}`);
    return html.replace(slot, (_, tag: string) => `${tag}${markup}</div>`);
}

const shell = fillSlot(
    source.replace("</head>", () => analytics + "</head>"),
    "navigation",
    renderToStaticMarkup(<Navigation pathname="" />),
)
    .replace('<div id="footer"></div>', () => renderToStaticMarkup(<Footer />));

function page(path: string, title: string, description: string, body: string) {
    const head = metadata({ title, description, url: siteUrl(path), noindex: path === "/404" });
    const html = fillSlot(
        shell.replace("</head>", () => head + "</head>"),
        "content",
        body,
    );
    return Bun.write(dir + (path === "/" ? "/index" : path) + ".html", html);
}

await Promise.all([
    Bun.write("build/shell.html", shell),
    Bun.write(
        dir + "/robots.txt",
        `User-agent: *\nAllow: /\nSitemap: ${siteUrl("/sitemap.xml")}\n`,
    ),
    page(
        "/",
        "Senior Full-Stack Developer & Founder",
        "Murtaza Baanihali — senior full-stack developer and founder building web and mobile products at Dhem. Explore selected projects, experience and résumé.",
        renderToString(<Home />),
    ),
    page(
        "/404",
        "Page not found",
        "The page you requested does not exist.",
        renderToStaticMarkup(<NotFound />),
    ),
    ...(["privacy", "terms"] as const).map(async (type) => {
        const content = await getPolicyContent(type);
        const title =
            type === "privacy" ? "Privacy Policy" : "Terms of Service";
        return page(
            "/" + type,
            title,
            title + " for Murtaza Baanihali’s portfolio.",
            renderToStaticMarkup(<PolicyView type={type} content={content} />),
        );
    }),
]);
