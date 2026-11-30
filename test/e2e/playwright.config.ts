// E2E（test-conventions.md 4.5）。テスト用のビルド（npm run build:e2e。out/e2e/）を Playwright で立ち上げる。
// アプリは1つずつ動かす（模擬の GitHub と保存先はテストごとに分ける）。
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: '.',
  testMatch: '*.e2e.ts',
  outputDir: '../../out/e2e-results',
  workers: 1,
  fullyParallel: false,
  retries: 0,
  // 定期の取り込み（60秒ごと）を待つテストがあるため長めにする
  timeout: 150_000,
  expect: { timeout: 20_000 },
  reporter: process.env['CI'] === undefined ? 'list' : [['github'], ['list']],
})
