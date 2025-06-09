import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"], // both module types
  dts: true, // generate .d.ts
  sourcemap: true,
  clean: true,
  target: "es2020",
});
