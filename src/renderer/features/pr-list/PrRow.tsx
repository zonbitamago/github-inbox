// PR の一覧の1行（component-frontend.md 2.2 の PrRow。F-14・F-15）。
// 状態・自分待ちの理由のラベル・タイトル・リポジトリと番号・作成者（bot の印）・更新。押すと GitHub の PR のページを開く（F-17）。
// 並び（CR-018）: 左に印（状態と自分待ちの理由。pr-icon.ts）、1行目にタイトルと右寄せの更新、2行目に理由・リポジトリと番号・作成者・状態（文字）。
// 自分が承認した PR は、理由のラベルの後ろに色の無いラベル「自分: 承認」を付ける（F-38。CR-022）。印には入れない。
// マージ済み・クローズの行は題名を補助の色にする（CR-020）。
// GitHub から取った文字は文字としてだけ出す（S-05）。文字で探した語は、探す対象の文字の中で強調する（D-032）。
import type { PullRequestItem } from '../../../shared/domain'
import { useLanguage, useT } from '../../i18n'
import { formatDateTime, formatRelativeTime } from '../../i18n/format'
import { Badge } from '../../ui/Badge'
import { HighlightedText } from '../../ui/HighlightedText'
import { Icon } from '../../ui/Icon'
import { repositoryLabel } from './filter-prs'
import { prRowIcon } from './pr-icon'
import { waitingReasonTone } from './reason-badge'
import styles from './PrRow.module.css'

export function PrRow({
  item,
  words,
  now,
  onOpen,
}: {
  item: PullRequestItem
  /** 文字で探した語（強調する） */
  words: readonly string[]
  now: Date
  onOpen: (item: PullRequestItem) => void
}) {
  const t = useT()
  const language = useLanguage()
  const icon = prRowIcon(item)
  // マージ済み・クローズは題名を薄くする（CR-020）
  const finished = item.state === 'merged' || item.state === 'closed'
  return (
    <li>
      <button
        type="button"
        className={finished ? `${styles.row} ${styles.finished}` : styles.row}
        onClick={() => onOpen(item)}
      >
        <span className={styles.mark}>
          <Icon name={icon.name} tone={icon.tone} />
        </span>
        <span className={styles.title}>
          <HighlightedText text={item.title} words={words} />
        </span>
        <time
          className={styles.time}
          dateTime={item.updatedAt}
          title={formatDateTime(item.updatedAt, language)}
        >
          {formatRelativeTime(item.updatedAt, now, language)}
        </time>
        <span className={styles.meta}>
          {/* 理由は表示の順（business-data.md 2.5）でメインから届く */}
          {item.waitingReasons.map((reason) => (
            <Badge key={reason} tone={waitingReasonTone(reason)}>
              {t(`waitingReason.${reason}`)}
            </Badge>
          ))}
          {item.approvedByViewer && <Badge>{t('prRow.approvedByViewer')}</Badge>}
          <span className={styles.repository}>
            <HighlightedText text={repositoryLabel(item)} words={words} />
          </span>
          <span className={styles.author}>
            <span>
              <HighlightedText text={item.author.login} words={words} />
            </span>
            {item.author.isBot && <Badge>{t('common.bot')}</Badge>}
          </span>
          <span>{t(`prState.${item.state}`)}</span>
        </span>
      </button>
    </li>
  )
}
