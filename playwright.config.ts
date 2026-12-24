import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  ...(process.env.PW_NO_WEBSERVER
    ? {}
    : {
        webServer: {
          command: "node node_modules/next/dist/bin/next start -p 3000",
          url: "http://localhost:3000/ships",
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
