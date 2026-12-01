// E2E: 重要な流れだけ（test-strategy.md 2.、test-conventions.md 4.5）。テスト用のビルドを模擬の GitHub に向けて立ち上げる。
// 立ち上げて一覧が出る（初回の流れ）、出来事を受け取って一覧に載る、PR をリロードする、設定を変える、受け取れていない表示、
// 配布物の CSP（security-rules.md S-04）。
import { expect, test } from '@playwright/test'
import { launchApp, signIn, type LaunchedApp } from './support/app'
import { recordedThreadOf, startMockGitHub, type MockGitHub } from './support/mock-github'

/** 配布物の画面の CSP（security-rules.md S-04。test/config/csp.test.ts と同じ） */
const EXPECTED_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"

let github: MockGitHub
let launched: LaunchedApp | undefined

test.beforeEach(async () => {
  github = await startMockGitHub()
})

test.afterEach(async () => {
  await launched?.close()
  launched = undefined
  await github.close()
})

// F-36・F-27・F-15、AC-29・AC-41
test('初めて立ち上げると案内が出て、サインインして終えると出来事の一覧と PR の一覧が出る', async () => {
  launched = await launchApp(github, { onboarded: false })
  const { page } = launched

  // 手順1（Mac でアプリケーションフォルダの外から開いたときだけ）・手順2（サインイン）
  await signIn(page)
  await page.getByRole('button', { name: '飛ばす' }).click()
  await page.getByRole('button', { name: '飛ばす' }).click()
  await page.getByRole('button', { name: '使い始める' }).click()

  // 取り戻しで受け取った出来事（記録した応答を今に合わせてずらしたもの）
  const events = page.getByRole('region', { name: '出来事' })
  await expect(events.getByText('一覧の並び順を更新日時にする').first()).toBeVisible()
  await page.getByRole('tab', { name: 'PR' }).click()
  const prs = page.getByRole('region', { name: 'PR' })
  await expect(prs.getByText('README に使い方を足す').first()).toBeVisible()

  expect(github.unexpected).toEqual([])
  expect(
    github.received.filter((route) => !route.startsWith('GET ') && route !== 'POST /graphql'),
  ).toEqual([])
})

// F-01〜F-06、AC-01・AC-12
test('立ち上げたまま、定期の取り込みで新しい出来事が届くと一覧に載る', async () => {
  const arriving = recordedThreadOf(106)
  github.withhold(arriving.id)
  launched = await launchApp(github, { onboarded: true })
  const { page } = launched
  await signIn(page)

  const events = page.getByRole('region', { name: '出来事' })
  await expect(events.getByText('一覧の並び順を更新日時にする').first()).toBeVisible()
  await expect(events.getByText('依存パッケージを更新する')).toHaveCount(0)

  // 次の取り込み（60秒ごと。github-api.md 2.）で届く
  github.deliver(arriving.id)
  await expect(events.getByText('依存パッケージを更新する').first()).toBeVisible({
    timeout: 90_000,
  })
})

// F-19・F-20、AC-20
test('PR の一覧をリロードすると、取り直した内容になる', async () => {
  launched = await launchApp(github, { onboarded: true })
  const { page } = launched
  await signIn(page)
  await page.getByRole('tab', { name: 'PR' }).click()
  const prs = page.getByRole('region', { name: 'PR' })
  await expect(prs.getByText('README に使い方を足す').first()).toBeVisible()

  const number = 105
  github.renamePullRequest(number, 'README に使い方を足す（E2E で変えた題名）')
  await prs.getByRole('button', { name: 'リロード' }).click()
  await expect(prs.getByText('README に使い方を足す（E2E で変えた題名）').first()).toBeVisible()
})

// F-26・F-35、AC-28・AC-44
test('設定で画面の配色と言語を変えると、すぐに効く', async () => {
  launched = await launchApp(github, { onboarded: true })
  const { page } = launched
  await signIn(page)
  // 名前は完全一致で探す（一覧が先に出ると、題名に「設定」を含む出来事の行にも当たるため）
  await page.getByRole('button', { name: '設定', exact: true }).click()

  await page.getByRole('combobox', { name: '画面の配色' }).selectOption('dark')
  // 画面の prefers-color-scheme が、メインが入れた外観（nativeTheme.themeSource）に従う（CR-012）。
  // E2E の型は Node.js のもの（画面の window の型が無い）ため、画面で評価する式は文字で渡す
  await expect
    .poll(() => page.evaluate("matchMedia('(prefers-color-scheme: dark)').matches"))
    .toBe(true)
  await page.getByRole('combobox', { name: '表示言語' }).selectOption('en')
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible()
})

// N-08、AC-13・AC-14
test('GitHub の認証が切れたときは、受け取れていないことと理由が出る', async () => {
  // ネットワークや GitHub の障害は、続けて失敗したときだけ出す（一度の揺れでは出さない。60秒ごとに数回待つことになる）。
  // E2E では、すぐに出る認証切れ（401）で表示を確かめる。障害の数え方はメインの結合のテストで見る
  github.failGitHubNotifications(401)
  launched = await launchApp(github, { onboarded: true })
  const { page } = launched
  await signIn(page)

  await expect(
    page.getByText('GitHub の認証が切れたため、出来事を受け取れていません。'),
  ).toBeVisible()
  await expect(page.getByRole('button', { name: 'サインインし直す' })).toBeVisible()
})

// security-rules.md S-04
test('画面の CSP が配布物の決まりのとおりで、画面から外へつなげない', async () => {
  launched = await launchApp(github, { onboarded: true })
  const { page } = launched

  const csp = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content')
  expect(csp).toBe(EXPECTED_CSP)
  // 画面から模擬の GitHub につなごうとしても、CSP の connect-src 'none' で止まる
  const blocked = await page.evaluate(
    `fetch(${JSON.stringify(`${github.origin}/user`)}).then(() => false, () => true)`,
  )
  expect(blocked).toBe(true)
  expect(github.received).not.toContain('GET /user')
})
