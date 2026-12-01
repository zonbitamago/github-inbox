import { describe, expect, it } from 'vitest'
import { prRowIcon } from './pr-icon'

// design-system.md 6.「行の印」
describe('PR の行の印（design-system.md 6.）', () => {
  it.each([
    [['review_pending'], 'primary'],
    [['changes_requested'], 'danger'],
    [['ci_failed'], 'danger'],
    [['approved'], 'success'],
    [['assigned'], 'mute'],
  ] as const)('自分待ちの理由 %j → 輪の中に点、色は %s', (reasons, tone) => {
    expect(prRowIcon({ state: 'open', waitingReasons: [...reasons] })).toEqual({
      name: 'pr-waiting',
      tone,
    })
  })

  it('理由が2つあれば、1つ目（表示の順で先のもの）の色にする', () => {
    expect(prRowIcon({ state: 'open', waitingReasons: ['approved', 'assigned'] })).toEqual({
      name: 'pr-waiting',
      tone: 'success',
    })
  })

  it.each([
    ['open', 'pr-open'],
    ['draft', 'pr-draft'],
    ['merged', 'pr-merged'],
    ['closed', 'pr-closed'],
  ] as const)('理由が無ければ状態 %s → %s、色は付けない', (state, name) => {
    expect(prRowIcon({ state, waitingReasons: [] })).toEqual({ name, tone: 'mute' })
  })

  it('下書きでも理由があれば、理由の印を出す', () => {
    expect(prRowIcon({ state: 'draft', waitingReasons: ['assigned'] })).toEqual({
      name: 'pr-waiting',
      tone: 'mute',
    })
  })
})
