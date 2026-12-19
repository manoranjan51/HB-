const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:8081',
    headless: true,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: 'npm run dev:client:web',
    url: 'http://127.0.0.1:8081',
    timeout: 120000,
    reuseExistingServer: true,
    env: {
      CI: '1',
      EXPO_NO_TELEMETRY: '1'
    }
  }
});
