// PR の一覧の行の印（design-system.md 6.「行の印」。CR-018）。
// 自分待ちの理由があれば、輪の中に点を1つ目の理由の色で。無ければ状態の形を、色を付けずに。
import type { PullRequestItem } from '../../../shared/domain'
import type { IconName, IconTone } from '../../ui/Icon'
import { waitingReasonTone } from './reason-badge'

export interface RowIcon {
  name: IconName
  tone: IconTone
}

const STATE_ICONS: Record<PullRequestItem['state'], IconName> = {
  open: 'pr-open',
  draft: 'pr-draft',
  merged: 'pr-merged',
  closed: 'pr-closed',
}

export function prRowIcon(item: Pick<PullRequestItem, 'state' | 'waitingReasons'>): RowIcon {
  // 理由は表示の順（business-data.md 2.5）でメインから届く
  const [first] = item.waitingReasons
  if (first === undefined) return { name: STATE_ICONS[item.state], tone: 'mute' }
  const tone = waitingReasonTone(first)
  return { name: 'pr-waiting', tone: tone === 'neutral' ? 'mute' : tone }
}
