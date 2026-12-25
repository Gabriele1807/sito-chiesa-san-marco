import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Script Node CommonJS di supporto (audit i18n, next.config.js): require() è corretto qui.
    files: ["*.js", ".*.js"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Generati o di altri: build dei test, strumenti e skill, copia del design system.
    ".next-test/**",
    "ds-bundle/**",
    "graphify-out/**",
    "playwright-report/**",
    "test-results/**",
    ".claude/**",
    ".agents/**",
  ]),
]);

export default eslintConfig;
