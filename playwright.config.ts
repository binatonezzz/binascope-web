import { existsSync } from "node:fs";
import { chromium, defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const baseURL = `http://127.0.0.1:${PORT}`;

/**
 * Playwright no longer ships a bundled Chromium build for macOS ≤ 13, so when
 * the bundled browser is unavailable we drive a locally installed Google
 * Chrome via the `chrome` channel instead. Set `PW_CHANNEL` to override
 * (`PW_CHANNEL=chromium` forces the bundled browser).
 */
function resolveChannel(): "chrome" | undefined {
  const override = process.env.PW_CHANNEL;
  if (override === "chromium") return undefined;
  if (override === "chrome") return "chrome";
  try {
    return existsSync(chromium.executablePath()) ? undefined : "chrome";
  } catch {
    return "chrome";
  }
}

/**
 * Smoke-test configuration. Playwright boots a production Next server (which
 * requires a build first) and drives it in Chromium with all API traffic mocked
 * via `page.route` in the spec — no real indexer or wallet is required.
 */
export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"], ["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        channel: resolveChannel(),
      },
    },
  ],
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${PORT}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
