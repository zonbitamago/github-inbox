// E2E で、テスト用のビルド（npm run build:e2e。out/e2e/）を立ち上げる（test-conventions.md 4.5）。
// 保存先は一時フォルダにし、利用者の設定・トークン・キーチェーンには触れない（src/main/app/test-build.ts）。
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { _electron as electron, type ElectronApplication, type Page } from '@playwright/test'
import { DEFAULT_SETTINGS, EVENT_TYPES, type Settings } from '../../../src/shared/domain'
import type { MockGitHub } from './mock-github'

const MAIN = resolve('out/e2e/main/index.js')

/** トークンの形をしていない、テストの中だけの値（test-conventions.md 5.） */
export const TEST_TOKEN = 'test-token-not-real'

/**
 * 使い始めの案内を終えた設定。デスクトップ通知は全部切る
 * （E2E の Mac の画面に出さないため。デスクトップ通知は手動のチェックリストで見る）
 */
const ONBOARDED: Settings = {
  ...DEFAULT_SETTINGS,
  desktopNotification: {
    byType: Object.fromEntries(EVENT_TYPES.map((type) => [type, false])) as Record<
      (typeof EVENT_TYPES)[number],
      boolean
    >,
    bots: false,
  },
  onboarding: { completedAt: new Date().toISOString() },
}

export interface LaunchedApp {
  app: ElectronApplication
  page: Page
  close(): Promise<void>
}

export async function launchApp(
  github: MockGitHub,
  options: {
    onboarded: boolean
    /** 案内を終えた設定に重ねる（README の画面の写しで、並べ方・配色を変えるため） */
    settings?: Partial<Settings>
  },
): Promise<LaunchedApp> {
  const userData = await mkdtemp(join(tmpdir(), 'github-inbox-e2e-'))
  if (options.onboarded) {
    await writeFile(
      join(userData, 'settings.json'),
      JSON.stringify({ ...ONBOARDED, ...options.settings }),
    )
  }
  const env = Object.fromEntries(
    Object.entries(process.env).filter(
      (entry): entry is [string, string] =>
        entry[1] !== undefined && entry[0] !== 'ELECTRON_RENDERER_URL',
    ),
  )
  const app = await electron.launch({
    args: [MAIN],
    // Playwright は既定で配色を「ライト」に固定する。アプリが入れた外観（nativeTheme）に従わせるため外す
    colorScheme: null,
    env: {
      ...env,
      GITHUB_INBOX_E2E_USER_DATA: userData,
      GITHUB_INBOX_E2E_GITHUB_ORIGIN: github.origin,
    },
  })
  const page = await app.firstWindow()
  return {
    app,
    page,
    close: async () => {
      await app.close()
      await rm(userData, { recursive: true, force: true })
    },
  }
}

/**
 * PAT を貼ってサインインする（F-27。模擬の GitHub が GET /user に答える）。
 * サインインしていなければ案内が出る。Mac でアプリケーションフォルダの外から開くと手順1が先に出るため「あとで」で進める
 * （E2E のアプリは node_modules の Electron で動くため、いつも外になる）
 */
export async function signIn(page: Page): Promise<void> {
  await page
    .getByRole('button', { name: 'あとで' })
    .or(page.getByLabel('トークン'))
    .first()
    .waitFor()
  const later = page.getByRole('button', { name: 'あとで' })
  if (await later.isVisible()) await later.click()
  await page.getByLabel('トークン').fill(TEST_TOKEN)
  await page.getByRole('button', { name: 'サインイン' }).click()
}
