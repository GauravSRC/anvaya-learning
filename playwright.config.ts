import { defineConfig } from "@playwright/test";
const remote = process.env.BASE_URL;
export default defineConfig({
  testDir: "./tests/browser",
  workers: 1,
  timeout: 45000,
  expect: { timeout: 10000 },
  use: {
    baseURL: remote || "http://127.0.0.1:3187",
    trace: "retain-on-failure",
  },
  webServer: remote
    ? undefined
    : {
        command: "npm run start -- -p 3187",
        url: "http://127.0.0.1:3187",
        reuseExistingServer: true,
        timeout: 90000,
      },
});
