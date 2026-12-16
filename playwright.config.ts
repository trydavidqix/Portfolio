import { defineConfig } from "@playwright/test";

const baseURL = process.env.PREVIEW_URL || "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "./tests",
  use: { baseURL, reducedMotion: "reduce" },
  webServer: process.env.PREVIEW_URL
    ? undefined
    : {
        command: "npm start",
        url: baseURL,
        reuseExistingServer: true,
      },
  reporter: "list",
  timeout: 60000,
});
