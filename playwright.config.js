// @ts-check
const { defineConfig, devices } = require('@playwright/test');

// Set CHROMIUM_PATH to reuse a locally installed Chromium (skips `playwright install`).
const executablePath = process.env.CHROMIUM_PATH || undefined;

module.exports = defineConfig({
  testDir: './tests',
  timeout: 45_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'off',
    reducedMotion: 'reduce',
    launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {} } },
    { name: 'mobile', use: { ...devices['Pixel 5'], launchOptions: executablePath ? { executablePath, args: ['--no-sandbox'] } : {} } },
  ],
  webServer: {
    command: 'python3 -m http.server 4173 --bind 127.0.0.1',
    url: 'http://localhost:4173/index.html',
    reuseExistingServer: !process.env.CI,
    timeout: 15_000,
  },
});
