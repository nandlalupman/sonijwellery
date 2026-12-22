import next from "eslint-config-next/core-web-vitals";
import ts from "eslint-config-next/typescript";
import { defineConfig, globalIgnores } from "eslint/config";
export default defineConfig([
  ...next,
  ...ts,
  {
    rules: {
      // Pre-encoded, locally served WebP/AVIF files use intentional, art-directed crops.
      "@next/next/no-img-element": "off",
      "react/no-unescaped-entities": "off",
    },
  },
  globalIgnores([
    "qa-output/**",
    "node_modules/**",
    ".next/**",
    "next-env.d.ts",
  ]),
]);
