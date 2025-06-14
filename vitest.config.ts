import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    environment: "jsdom", // use 'node' if it's Node-only
    testTimeout: 10000, // Adjust as needed
  },
});
