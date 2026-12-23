import { defineConfig, loadEnv } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "NEXT_PUBLIC_");
    return {
        resolve: {
            alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
        },
        define: {
            "import.meta.env.PORTFOLIO_ICON": JSON.stringify(
                env.NEXT_PUBLIC_MEDIA_CDN_DOMAIN
                    ? new URL(
                          "/portfolio/favicon.png",
                          env.NEXT_PUBLIC_MEDIA_CDN_DOMAIN,
                      ).href
                    : "/favicon.ico",
            ),
            "process.env.NEXT_PUBLIC_MEDIA_CDN_DOMAIN": JSON.stringify(
                env.NEXT_PUBLIC_MEDIA_CDN_DOMAIN,
            ),
            "process.env.NEXT_PUBLIC_CONTACT_EMAIL": JSON.stringify(
                env.NEXT_PUBLIC_CONTACT_EMAIL || "",
            ),
            "process.env.NEXT_PUBLIC_APP_URL": JSON.stringify(
                env.NEXT_PUBLIC_APP_URL || "https://dev.dhem.io",
            ),
        },
        build: {
            outDir: "build/site",
            rolldownOptions: {
                onwarn(warning, warn) {
                    if (warning.code !== "MODULE_LEVEL_DIRECTIVE")
                        warn(warning);
                },
            },
        },
    };
});
