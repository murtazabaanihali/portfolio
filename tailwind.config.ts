import animate from "tailwindcss-animate";
import type { Config } from "tailwindcss";

const config = {
    darkMode: ["class"],
    content: [
        "./components/**/*.{ts,tsx}",
        "./app/**/*.{ts,tsx}",
        "./worker/**/*.ts",
        "./lib/layout-classes.ts",
        "./index.html",
        "*.{js,ts,jsx,tsx,mdx}",
    ],
    prefix: "",
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            borderColor: {
                DEFAULT: "hsl(var(--border))",
            },
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                sans: ["Inter", "system-ui", "sans-serif"],
            },
            keyframes: {
                "page-enter": {
                    from: { opacity: "0", transform: "translateY(8px)" },
                    to: { opacity: "1", transform: "translateY(0)" },
                },
                "hero-arrive": {
                    from: { opacity: "0", translate: "0 14px" },
                },
                glide: {
                    to: { translate: "10% -12%" },
                },
                "reading-progress": {
                    from: { transform: "scaleX(0)" },
                    to: { transform: "scaleX(1)" },
                },
            },
            animation: {
                "page-enter":
                    "page-enter 240ms cubic-bezier(0.22, 1, 0.36, 1) both",
                "hero-arrive":
                    "hero-arrive 650ms cubic-bezier(0.22, 1, 0.36, 1) var(--hero-delay, 0ms) backwards",
                glide: "glide 14s ease-in-out infinite alternate",
                "reading-progress": "reading-progress linear both",
            },
        },
    },
    plugins: [animate],
} satisfies Config;

export default config;
