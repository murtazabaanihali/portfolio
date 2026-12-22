import nextConfig from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      ".open-next/**",
      "node_modules/**",
      ".work/**",
      "dist/**",
      "build/**",
      "tools/**",
    ],
  },
  ...nextConfig,
  {
    rules: {
      "react/no-unescaped-entities": "off",
      // Static Assets serve HTML, not Next.js client-navigation RSC payloads.
      "@next/next/no-html-link-for-pages": "off",
    },
  },
];

export default eslintConfig;
