import { defineConfig } from "tsdown";

export default defineConfig({
  entry: { index: "src/index.ts", migrate: "src/migrate.ts" },
  format: "esm",
  platform: "node",
  fixedExtension: true,
  noExternal: ["@goated/shared"],
  clean: true,
});
