/// <reference types="vitest" />
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    passWithNoTests: true,
    hookTimeout: 30000,
    exclude: ["**/node_modules/**"],
  },
});
