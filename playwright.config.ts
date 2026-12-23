import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3142";
export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  use: {
    baseURL,
    locale: "es-CO",
  },
  webServer: {
    command: "npm run start -- --hostname 127.0.0.1 --port 3142",
    url: baseURL + "/today",
  },
});
