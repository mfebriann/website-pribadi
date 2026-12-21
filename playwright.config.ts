import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3100";
export default defineConfig({
  testDir: "./tests",
  workers: 2,
  use: {
    baseURL,
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  webServer: {
    command: "npm run start -- --port 3100",
    url: baseURL,
    // Tests never send email or index the local fixture, even if .env.local exists.
    env: { RESEND_API_KEY: "", CONTACT_TO_EMAIL: "", CONTACT_FROM_EMAIL: "", SITE_URL: "", ASK_CHAT_URL: "" },
    timeout: 60_000,
  },
});
