import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

// Release の説明（build-and-release.md 4.・5.、security-rules.md 2.）。
// 版の PR に入れた「変わったこと」（<版>.md）と共通の雛形（common.md）を、release.yml がつないで下書きに入れる。
// 説明の無い版の PR は、タグを付ける前にここで落ちる。

const DIR = 'docs/build/release-notes'
const { version } = JSON.parse(readFileSync('package.json', 'utf-8')) as { version: string }
const common = readFileSync(`${DIR}/common.md`, 'utf-8')
const changeFiles = readdirSync(DIR).filter((name) => name !== 'common.md')

describe('Release の説明（build-and-release.md 5.）', () => {
  it('package.json の版の「変わったこと」がある', () => {
    const path = `${DIR}/${version}.md`
    expect(existsSync(path), `${path} を版の PR に入れる`).toBe(true)
  })

  it.each(changeFiles)('%s: 名前は版、1行目は「<版> で変わったこと」の見出し', (name) => {
    const fileVersion = name.replace(/\.md$/, '')
    expect(fileVersion).toMatch(/^\d+\.\d+\.\d+$/)
    expect(readFileSync(`${DIR}/${name}`, 'utf-8').split('\n')[0]).toBe(
      `## ${fileVersion} で変わったこと`,
    )
  })

  it('共通の雛形に、対応する OS と初めて開くときの警告の越え方がある（F-30）', () => {
    for (const heading of [
      '## 対応する OS',
      '## 入れ方',
      '## 初めて開くとき（署名していないため、OS の警告が出ます）',
      '## 版を上げたとき（Mac）',
    ])
      expect(common.split('\n')).toContain(heading)
  })

  it('雛形の配布物の名前は、electron-builder.yml の名前と同じ形（build-and-release.md 2.）', () => {
    const builder = readFileSync('electron-builder.yml', 'utf-8')
    expect(builder).toContain('artifactName: ${productName}-${version}-${arch}.${ext}')
    expect(builder).toContain('artifactName: ${productName}-Setup-${version}.${ext}')
    expect(common).toContain('`github-inbox-{version}-universal.dmg`')
    expect(common).toContain('`github-inbox-Setup-{version}.exe`')
  })

  it('release.yml は、この2つから下書きの説明を作る', () => {
    const release = readFileSync('.github/workflows/release.yml', 'utf-8')
    expect(release).toContain('changes="docs/build/release-notes/${version}.md"')
    expect(release).toContain('docs/build/release-notes/common.md')
    expect(release).toContain('--notes-file "$RUNNER_TEMP/release-notes.md"')
  })
})
