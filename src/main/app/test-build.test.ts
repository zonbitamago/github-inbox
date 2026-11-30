import { describe, expect, it } from 'vitest'
import { readTestBuildSettings } from './test-build'

const env = {
  GITHUB_INBOX_E2E_USER_DATA: '/tmp/github-inbox-e2e-1',
  GITHUB_INBOX_E2E_GITHUB_ORIGIN: 'http://127.0.0.1:4010',
}

// テスト用のビルド（electron-vite build --mode e2e）だけで読む（test-conventions.md 4.5）
describe('テスト用のビルドの設定を環境変数から読む', () => {
  it('保存先と、模擬の GitHub の向け先を読む', () => {
    expect(readTestBuildSettings(env)).toEqual({
      userData: '/tmp/github-inbox-e2e-1',
      githubOrigin: 'http://127.0.0.1:4010',
    })
  })

  it('localhost も向け先にできる', () => {
    expect(
      readTestBuildSettings({ ...env, GITHUB_INBOX_E2E_GITHUB_ORIGIN: 'http://localhost:4010' })
        .githubOrigin,
    ).toBe('http://localhost:4010')
  })

  it.each([
    ['保存先が無い', { ...env, GITHUB_INBOX_E2E_USER_DATA: undefined }],
    ['保存先が相対の場所', { ...env, GITHUB_INBOX_E2E_USER_DATA: 'tmp/e2e' }],
    ['向け先が無い', { ...env, GITHUB_INBOX_E2E_GITHUB_ORIGIN: undefined }],
    ['向け先が手元の外', { ...env, GITHUB_INBOX_E2E_GITHUB_ORIGIN: 'https://api.github.com' }],
    ['向け先にパスがある', { ...env, GITHUB_INBOX_E2E_GITHUB_ORIGIN: 'http://127.0.0.1:4010/x' }],
    ['向け先が URL でない', { ...env, GITHUB_INBOX_E2E_GITHUB_ORIGIN: '127.0.0.1:4010' }],
  ])('%s なら立ち上げない', (_name, given) => {
    expect(() => readTestBuildSettings(given)).toThrow('test_build_settings_invalid')
  })
})
