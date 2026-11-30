import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// 配布物の設定（build-and-release.md 2.、security-rules.md S-18、risk-register.md R-08）。
// Hardened Runtime・署名・許可（entitlements）を黙って緩めないため、人が PR で見る代わりにここで確かめる（⑭ S7a）。
// YAML の部品は入れず、行で調べる（workflows.test.ts と同じ。部品を足さない。coding-standards.md 1.）。

const code = readFileSync('electron-builder.yml', 'utf-8')
  .split('\n')
  .map((line) => line.replace(/\s+#.*$/, ''))
  .filter((line) => line.trim() !== '')

/** 最上位の項目の中身（字下げした行）を、字下げを除いて返す */
function section(key: string): string[] {
  const start = code.indexOf(`${key}:`)
  if (start === -1) throw new Error(`electron-builder.yml に ${key}: が無い`)
  const rest = code.slice(start + 1)
  const end = rest.findIndex((line) => !/^\s/.test(line))
  return (end === -1 ? rest : rest.slice(0, end)).map((line) => line.trim())
}

describe('配布物の設定（electron-builder.yml）', () => {
  it('アプリの識別子は最初に配った後は変えない（build-and-release.md 1.）', () => {
    expect(code).toContain('appId: io.github.zonbitamago.github-inbox')
  })

  it('設定は electron-builder.yml の1か所だけ（package.json の build で上書きしない）', () => {
    const packageJson: unknown = JSON.parse(readFileSync('package.json', 'utf-8'))
    expect(packageJson).not.toHaveProperty('build')
  })

  it('Mac は ad-hoc 署名で、Hardened Runtime を入れる（S-18、R-08）', () => {
    const mac = section('mac')
    // 引用符は一重でも二重でもよい（Prettier は一重にする）
    expect(mac.some((line) => /^identity: (['"])-\1$/.test(line))).toBe(true)
    expect(mac).toContain('hardenedRuntime: true')
  })

  it('許可（entitlements）は electron-builder の既定のものだけで、足さない（build-and-release.md 2.）', () => {
    expect(code.filter((line) => /entitlements|allow-dyld/i.test(line))).toEqual([])
  })

  it('Windows は利用者ごとに入れ、管理者の権限を求めない（ADR-008）', () => {
    const nsis = section('nsis')
    expect(nsis).toContain('perMachine: false')
    expect(nsis).toContain('allowElevation: false')
  })

  it('配布物は下書きの Release に置く。公開は技術者が見直してから（build-and-release.md 3.）', () => {
    const publish = section('publish')
    expect(publish).toContain('provider: github')
    expect(publish).toContain('releaseType: draft')
  })
})
