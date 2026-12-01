import { useId } from 'react'
import { Icon } from './Icon'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
}

/**
 * 名前の付いた選択欄（component-frontend.md 2.3）。
 * field は名前を上に出す形（設定の画面）。chip は名前を中に書いた丸い形（一覧の絞り込み。design-system.md 2.1 の color-chip。CR-018）
 */
export function Select({
  label,
  value,
  options,
  onChange,
  variant = 'field',
}: {
  label: string
  value: string
  options: readonly SelectOption[]
  onChange: (value: string) => void
  variant?: 'field' | 'chip'
}) {
  const id = useId()
  const select = (
    <select
      id={id}
      className={variant === 'chip' ? styles.chipSelect : styles.select}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
  if (variant === 'chip') {
    return (
      <div className={styles.chip}>
        <label htmlFor={id} className={styles.chipLabel}>
          {label}
        </label>
        {select}
        <span className={styles.chevron}>
          <Icon name="chevron" size="sm" />
        </span>
      </div>
    )
  }
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {select}
    </div>
  )
}
