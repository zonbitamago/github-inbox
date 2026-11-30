import { describe, expect, it } from 'vitest'
import { redirectedFetch } from './redirect'

function recordingFetch() {
  const sent: { url: string; init: RequestInit | undefined }[] = []
  const send: typeof fetch = (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    sent.push({ url, init })
    return Promise.resolve(new Response(null, { status: 204 }))
  }
  return { send, sent }
}

// テスト用のビルド（E2E）だけで使う（test-conventions.md 4.5）
describe('GitHub への問い合わせを模擬の GitHub に向け直す', () => {
  it('api.github.com への問い合わせを、パス・クエリ・中身はそのままで、向け先だけ変える', async () => {
    const { send, sent } = recordingFetch()
    const init: RequestInit = { method: 'POST', body: '{}' }
    await redirectedFetch('http://127.0.0.1:4010', send)(
      new URL('https://api.github.com/notifications?all=true'),
      init,
    )
    expect(sent).toEqual([{ url: 'http://127.0.0.1:4010/notifications?all=true', init }])
  })

  it('文字の URL でも向け直す', async () => {
    const { send, sent } = recordingFetch()
    await redirectedFetch('http://localhost:4010', send)('https://api.github.com/user')
    expect(sent.map(({ url }) => url)).toEqual(['http://localhost:4010/user'])
  })

  it('api.github.com の外への問い合わせは送らない', async () => {
    const { send, sent } = recordingFetch()
    await expect(
      redirectedFetch('http://127.0.0.1:4010', send)('https://example.com/user'),
    ).rejects.toThrow('github_redirect_not_allowed')
    expect(sent).toEqual([])
  })
})
