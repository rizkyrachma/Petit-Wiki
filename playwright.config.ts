import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  workers: 2,
  timeout: 60_000,
  use: {
    baseURL: "http://localhost:3000",
    channel: process.platform === "win32" ? "msedge" : undefined,
  },
  webServer: {
    command: "npm run dev",
    url: "http://localhost:3000/dev/components",
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
