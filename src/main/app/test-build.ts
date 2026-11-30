// テスト用のビルド（electron-vite build --mode e2e）の設定（test-conventions.md 4.5）。E2E が環境変数で渡す。
// 保存先を一時フォルダにし（利用者の設定・トークンに触れない）、GitHub への問い合わせを手元の模擬の GitHub に向ける。
// 普通のビルド（配布物）では読まない（src/main/index.ts の import.meta.env.MODE の分岐ごと消える）。
import { isAbsolute } from 'node:path'

export interface TestBuildSettings {
  /** 設定・トークン・出来事の保存先（app.getPath('userData') の代わり） */
  userData: string
  /** 模擬の GitHub の向け先（http://127.0.0.1:<port> など。手元だけ） */
  githubOrigin: string
}

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost'])

function invalid(): never {
  throw new Error('test_build_settings_invalid')
}

function loopbackOrigin(value: string | undefined): string {
  if (value === undefined || !URL.canParse(value)) invalid()
  const url = new URL(value)
  if (!LOOPBACK_HOSTS.has(url.hostname) || url.origin !== value) invalid()
  return url.origin
}

export function readTestBuildSettings(env: Record<string, string | undefined>): TestBuildSettings {
  const userData = env['GITHUB_INBOX_E2E_USER_DATA']
  if (userData === undefined || !isAbsolute(userData)) invalid()
  return { userData, githubOrigin: loopbackOrigin(env['GITHUB_INBOX_E2E_GITHUB_ORIGIN']) }
}
