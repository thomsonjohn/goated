import { defineConfig } from "tsdown";

export default defineConfig({
  entry: { index: "src/index.ts", migrate: "src/migrate.ts" },
  format: "esm",
  platform: "node",
  fixedExtension: true,
  noExternal: ["@squadron/shared"],
  clean: true,
});
