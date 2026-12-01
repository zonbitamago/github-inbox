// 使い始めの案内の手順（component-frontend.md 3.）と、左の手順の一覧の印（design-system.md 6.。CR-019・D-039）。
import type { Platform } from '../../../shared/ipc-contract'
import type { StepState } from '../../ui/StepList'

export type OnboardingStepId =
  'applications_folder' | 'sign_in' | 'github_settings' | 'desktop_notification' | 'finish'

/**
 * 出す手順。手順1は Mac でアプリケーションフォルダの外のときだけ。
 * 設定から開き直したとき（again）はサインインしているので手順2を出さない（2026-11-27 技術者が決めた）
 */
export function onboardingSteps({
  platform,
  inApplicationsFolder,
  again,
}: {
  platform: Platform
  inApplicationsFolder: boolean | null
  again: boolean
}): OnboardingStepId[] {
  const steps: OnboardingStepId[] = []
  if (platform === 'darwin' && inApplicationsFolder === false) steps.push('applications_folder')
  if (!again) steps.push('sign_in')
  steps.push('github_settings', 'desktop_notification', 'finish')
  return steps
}

/**
 * 手順の一覧の印。今の手順は「今」。それ以外は、やることを済ませた手順を「済んだ」（戻ったときは今より後でも）、
 * 今より前で済ませていない手順（飛ばした・「あとで」にした）を「飛ばした」、残りを「この後」にする（AI案。CR-019）
 */
export function stepStates(
  steps: readonly OnboardingStepId[],
  current: number,
  completed: ReadonlySet<OnboardingStepId>,
): StepState[] {
  return steps.map((step, index) => {
    if (index === current) return 'current'
    if (completed.has(step)) return 'done'
    return index < current ? 'skipped' : 'upcoming'
  })
}
