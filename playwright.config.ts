import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e', forbidOnly: !!process.env.CI, retries: 0, workers: 2,
  use: { baseURL: 'http://127.0.0.1:4173/safesteps-frontend/', browserName: 'chromium', headless: true },
  webServer: {
    command: 'vite build --outDir test-results-build && vite preview --outDir test-results-build --base /safesteps-frontend/ --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173/safesteps-frontend/', reuseExistingServer: false,
    env: { VITE_COACH_URL: 'https://coach.example.invalid/api/coach' },
  },
});
