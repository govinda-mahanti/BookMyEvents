import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/tests/setup.js",
    css: true,
    include: ["src/tests/**/*.{test,spec}.{js,jsx}",
    ],
      globals: true,
  environment: "jsdom",
  setupFiles: "./src/tests/setup.js",
  include: ["src/tests/**/*.{test,spec}.{js,jsx}"],
  reporters: ["verbose"],
  outputFile: undefined,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.{js,jsx}"],
      exclude: ["src/tests/**", "src/main.jsx"],
    },
  },
});