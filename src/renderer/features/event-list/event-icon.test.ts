import { describe, expect, it } from 'vitest'
import { eventRowIcon } from './event-icon'

// design-system.md 6.「行の印」
describe('出来事の行の印（design-system.md 6.）', () => {
  it.each([
    ['review_requested', 'eye', 'primary'],
    ['comment', 'comment', 'mute'],
    ['participating', 'comment', 'mute'],
    ['mention', 'mention', 'mute'],
    ['assign', 'assign', 'mute'],
  ] as const)('種類 %s → %s（%s）', (type, name, tone) => {
    expect(eventRowIcon({ type })).toEqual({ name, tone })
  })

  it.each([
    ['approved', 'check', 'success'],
    ['changes_requested', 'cross', 'danger'],
    ['commented', 'comment', 'mute'],
  ] as const)('レビューの結果 %s → %s（%s）', (reviewResult, name, tone) => {
    expect(eventRowIcon({ type: 'review', reviewResult })).toEqual({ name, tone })
  })

  it('結果の無いレビューは吹き出し', () => {
    expect(eventRowIcon({ type: 'review' })).toEqual({ name: 'comment', tone: 'mute' })
  })

  it.each([
    ['success', 'check', 'success'],
    ['failure', 'cross', 'danger'],
    ['timed_out', 'cross', 'danger'],
    ['cancelled', 'ci', 'mute'],
    ['skipped', 'ci', 'mute'],
  ] as const)('CI の結果 %s → %s（%s）', (ciConclusion, name, tone) => {
    expect(eventRowIcon({ type: 'ci', ciConclusion })).toEqual({ name, tone })
  })
})
