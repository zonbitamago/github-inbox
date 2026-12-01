import { Icon } from './Icon'
import styles from './StepList.module.css'

/** 手順の印（design-system.md 6.「案内の手順の一覧」。CR-019） */
export type StepState = 'done' | 'skipped' | 'current' | 'upcoming'

export interface StepListItem {
  key: string
  label: string
  state: StepState
}

/**
 * 手順の一覧（使い始めの案内の左の列。CR-019・D-039）。番号は1から数える。
 * 文字は外から渡す（ui/ は業務の言葉を知らない）。stateLabels は、済ませた・飛ばしたことを読み上げで添える文字
 */
export function StepList({
  items,
  stateLabels,
}: {
  items: readonly StepListItem[]
  stateLabels: { done: string; skipped: string }
}) {
  return (
    <ol className={styles.list}>
      {items.map((item, index) => (
        <li
          key={item.key}
          className={`${styles.step} ${styles[item.state]}`}
          aria-current={item.state === 'current' ? 'step' : undefined}
        >
          <span className={styles.mark} aria-hidden="true">
            {item.state === 'done' ? <Icon name="check" size="sm" /> : index + 1}
          </span>
          <span>{item.label}</span>
          {item.state === 'done' || item.state === 'skipped' ? (
            <span className={styles.hidden}>{stateLabels[item.state]}</span>
          ) : null}
        </li>
      ))}
    </ol>
  )
}
