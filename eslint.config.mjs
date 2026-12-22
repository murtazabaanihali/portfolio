import ts from "typescript-eslint";
import hooks from "eslint-plugin-react-hooks";

export default [
    {
        ignores: [
            "node_modules/**",
            "tools/**",
            "build/**",
            ".*/**",
            "next-env.d.ts",
            "cloudflare-env.d.ts",
        ],
    },
    ...ts.configs.recommended,
    {
        files: ["**/*.{ts,tsx}"],
        plugins: { "react-hooks": hooks },
        rules: {
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": "warn",
            "@typescript-eslint/no-explicit-any": "off",
            "@typescript-eslint/no-unused-vars": [
                "error",
                { argsIgnorePattern: "^_" },
            ],
        },
    },
];
