import { describe, expect, it } from 'vitest'
import { onboardingSteps, stepStates } from './steps'

// component-frontend.md 3.（出す手順）、design-system.md 6.「案内の手順の一覧」（CR-019）
describe('使い始めの案内で出す手順（component-frontend.md 3.）', () => {
  it('Mac でアプリケーションフォルダの外なら、手順1から5つ出す', () => {
    expect(
      onboardingSteps({ platform: 'darwin', inApplicationsFolder: false, again: false }),
    ).toEqual([
      'applications_folder',
      'sign_in',
      'github_settings',
      'desktop_notification',
      'finish',
    ])
  })

  it('アプリケーションフォルダの中や Windows では、手順1を出さない', () => {
    const steps = ['sign_in', 'github_settings', 'desktop_notification', 'finish']
    expect(
      onboardingSteps({ platform: 'darwin', inApplicationsFolder: true, again: false }),
    ).toEqual(steps)
    expect(
      onboardingSteps({ platform: 'win32', inApplicationsFolder: null, again: false }),
    ).toEqual(steps)
  })

  it('設定から開き直したときは、手順2（サインイン）を出さない', () => {
    expect(onboardingSteps({ platform: 'win32', inApplicationsFolder: null, again: true })).toEqual(
      ['github_settings', 'desktop_notification', 'finish'],
    )
  })
})

describe('手順の一覧の印（design-system.md 6.。CR-019）', () => {
  const steps = [
    'applications_folder',
    'sign_in',
    'github_settings',
    'desktop_notification',
    'finish',
  ] as const

  it('今より前で、やることを済ませた手順は「済んだ」、済ませていない手順は「飛ばした」', () => {
    expect(stepStates(steps, 2, new Set(['sign_in']))).toEqual([
      'skipped',
      'done',
      'current',
      'upcoming',
      'upcoming',
    ])
  })

  it('戻ったときは、今より後でも済ませた手順を「済んだ」にする', () => {
    expect(stepStates(steps, 0, new Set(['sign_in', 'github_settings']))).toEqual([
      'current',
      'done',
      'done',
      'upcoming',
      'upcoming',
    ])
  })

  it('今の手順は、済ませていても「今」にする', () => {
    expect(stepStates(steps, 1, new Set(['sign_in']))).toEqual([
      'skipped',
      'current',
      'upcoming',
      'upcoming',
      'upcoming',
    ])
  })
})
