// 出来事の一覧の行の印（design-system.md 6.「行の印」。CR-018）。
// 種類で形を決め、レビューの結果・CI の結果があれば、その結果のラベルと同じ色にする。
import type { GitHubEvent } from '../../../shared/domain'
import type { BadgeTone } from '../../ui/Badge'
import type { IconName, IconTone } from '../../ui/Icon'
import { ciConclusionTone, reviewResultTone } from './result-badge'

export interface RowIcon {
  name: IconName
  tone: IconTone
}

/** 結果の色から形を決める（成功・承認はチェック、失敗・修正依頼はバツ、ほかは fallback） */
function resultIcon(tone: BadgeTone, fallback: IconName): RowIcon {
  if (tone === 'success') return { name: 'check', tone: 'success' }
  if (tone === 'danger') return { name: 'cross', tone: 'danger' }
  return { name: fallback, tone: 'mute' }
}

export function eventRowIcon(
  event: Pick<GitHubEvent, 'type'> & Partial<Pick<GitHubEvent, 'reviewResult' | 'ciConclusion'>>,
): RowIcon {
  switch (event.type) {
    case 'review_requested':
      return { name: 'eye', tone: 'primary' }
    case 'review':
      return event.reviewResult === undefined
        ? { name: 'comment', tone: 'mute' }
        : resultIcon(reviewResultTone(event.reviewResult), 'comment')
    case 'ci':
      return event.ciConclusion === undefined
        ? { name: 'ci', tone: 'mute' }
        : resultIcon(ciConclusionTone(event.ciConclusion), 'ci')
    case 'comment':
    case 'participating':
      return { name: 'comment', tone: 'mute' }
    case 'mention':
      return { name: 'mention', tone: 'mute' }
    case 'assign':
      return { name: 'assign', tone: 'mute' }
  }
}
