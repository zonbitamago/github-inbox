// README の画面の写し（docs/images/）を撮る。CI では動かさない（README_SCREENSHOTS=1 のときだけ）。
// テスト用のビルドを模擬の GitHub（記録した応答を架空の名前に置き換えたもの。test-conventions.md 3.）に向けるため、
// 実データ（会社のリポジトリ名・題名・人の名前）は映らない。撮り直し方は README.md の「画面の写しを撮り直す」。
import { resolve } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { launchApp, signIn, type LaunchedApp } from './support/app'
import { startMockGitHub, type MockGitHub } from './support/mock-github'

const IMAGES = resolve('docs/images')

let github: MockGitHub
let launched: LaunchedApp | undefined

test.skip(process.env['README_SCREENSHOTS'] !== '1', 'README の画面の写しを撮るときだけ動かす')

test.beforeEach(async () => {
  github = await startMockGitHub()
})

test.afterEach(async () => {
  await launched?.close()
  launched = undefined
  await github.close()
})

/** サインインして、取り戻しが終わり、両方の一覧が出るまで待つ */
async function ready(page: Page): Promise<void> {
  await signIn(page)
  await expect(page.getByText('一覧の並び順を更新日時にする').first()).toBeVisible()
  await expect(page.getByText('出来事を取り込んでいます。')).toHaveCount(0)
  // マウスが行の上にあると、その行が強調されて写るため外す
  await page.mouse.move(0, 0)
}

test('出来事の一覧と PR の一覧（タブ・ライト）', async () => {
  launched = await launchApp(github, { onboarded: true, settings: { appearance: 'light' } })
  const { page } = launched
  await ready(page)
  await page.screenshot({ path: `${IMAGES}/events.png` })

  await page.getByRole('tab', { name: 'PR' }).click()
  await expect(
    page.getByRole('region', { name: 'PR' }).getByText('README に使い方を足す').first(),
  ).toBeVisible()
  await page.screenshot({ path: `${IMAGES}/pull-requests.png` })
})

test('左右に並べる（ダーク）', async () => {
  launched = await launchApp(github, {
    onboarded: true,
    settings: { appearance: 'dark', layout: 'side_by_side' },
  })
  const { app, page } = launched
  // 左右に並べると狭くなるため、窓を広げて撮る
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]?.setSize(1280, 760))
  await ready(page)
  await expect(
    page.getByRole('region', { name: 'PR' }).getByText('README に使い方を足す').first(),
  ).toBeVisible()
  await page.screenshot({ path: `${IMAGES}/side-by-side-dark.png` })
})
