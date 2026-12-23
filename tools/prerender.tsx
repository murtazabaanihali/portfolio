import { renderToStaticMarkup, renderToString } from "react-dom/server";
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
const shell = source
    .replace("</head>", () => analytics + "</head>")
    .replace(
        /(<div id="navigation"[^>]*>)<\/div>/,
        (_, openingTag: string) =>
            `${openingTag}${renderToStaticMarkup(<Navigation pathname="" />)}</div>`,
    )
    .replace('<div id="footer"></div>', () => renderToStaticMarkup(<Footer />));

function page(path: string, title: string, description: string, body: string) {
    const head = metadata({ title, description, url: siteUrl(path) });
    const html = shell
        .replace("</head>", () => head + "</head>")
        .replace(
            /(<div id="content"[^>]*>)<\/div>/,
            (_, openingTag: string) => `${openingTag}${body}</div>`,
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
