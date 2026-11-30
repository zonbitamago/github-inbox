// テスト用のビルド（electron-vite build --mode e2e）だけで使う（test-conventions.md 4.5）。
// GitHub への問い合わせを、E2E の中で立てた模擬の GitHub に向け直す。問い合わせ先の検査（client.ts）は
// api.github.com のままにし、送る直前に向け先だけを変える。普通のビルド（配布物）には入らない（src/main/index.ts）。
import { GITHUB_API_BASE_URL } from './client'

const hrefOf = (input: string | URL | Request): string =>
  typeof input === 'string' ? input : input instanceof URL ? input.href : input.url

export function redirectedFetch(origin: string, send: typeof fetch = fetch): typeof fetch {
  const target = new URL(origin)
  const github = new URL(GITHUB_API_BASE_URL)
  return (input, init) => {
    const url = new URL(hrefOf(input))
    if (url.origin !== github.origin) {
      return Promise.reject(new Error('github_redirect_not_allowed'))
    }
    url.protocol = target.protocol
    url.host = target.host
    return send(url, init)
  }
}
