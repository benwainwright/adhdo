import { defineConfig } from '@playwright/test';
import {
  API_COVERAGE_FOLDER,
  IS_MEASURING,
  START_RECORDED_API,
} from './scripts/e2e-coverage/src/recordings.ts';

const isCi = Boolean(process.env['CI']);
const isBuilt = isCi && !IS_MEASURING;
const API_PORT = 3002;
const WEB_PORT = 5174;

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: isCi,
  retries: isCi ? 1 : 0,
  reporter: isCi ? [['github'], ['blob'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: `http://localhost:${String(WEB_PORT)}`, trace: 'retain-on-failure' },
  webServer: [
    {
      command: IS_MEASURING ? START_RECORDED_API : 'npm run start -w @starter/api',
      url: `http://localhost:${String(API_PORT)}/api/greeting`,
      env: {
        PORT: String(API_PORT),
        ...(IS_MEASURING && { NODE_V8_COVERAGE: API_COVERAGE_FOLDER }),
      },
      gracefulShutdown: { signal: 'SIGTERM', timeout: 30_000 },
    },
    {
      command: isBuilt
        ? 'npm run build:app -w @starter/web && npm run preview -w @starter/web -- --strictPort --port 5174'
        : 'npm run dev -w @starter/web',
      port: WEB_PORT,
      env: { WEB_PORT: String(WEB_PORT), API_PORT: String(API_PORT) },
      timeout: 180_000,
    },
  ],
});
