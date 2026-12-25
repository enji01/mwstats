import { defineConfig } from "@playwright/test";

const PORT = process.env.PW_PORT || "3000";
const BASE_URL = process.env.PW_BASE_URL || `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
  },
  ...(process.env.PW_NO_WEBSERVER
    ? {}
    : {
        webServer: {
          command: `node node_modules/next/dist/bin/next start -p ${PORT}`,
          url: `${BASE_URL}/ships`,
          reuseExistingServer: true,
          timeout: 60000,
        },
      }),
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1280, height: 680 } },
    },
    {
      name: "mobile",
      use: { viewport: { width: 375, height: 667 } },
    },
  ],
});
