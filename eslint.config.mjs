import js from "@eslint/js";
import tseslint from "typescript-eslint";
import prettier from "eslint-config-prettier/flat";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["**/dist/**", "**/drizzle/**", "apps/mobile/**"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  prettier,
]);
