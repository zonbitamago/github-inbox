import { useId } from 'react'
import { Icon } from './Icon'
import styles from './Select.module.css'

export interface SelectOption {
  value: string
  label: string
}

/**
 * 名前の付いた選択欄（component-frontend.md 2.3）。
 * field は名前を上に出す形。plain は名前を見せず、読み上げの名前だけ付ける形（設定の行。名前は行の左に出す。CR-020）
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
  variant?: 'field' | 'plain'
}) {
  const id = useId()
  const items = options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ))
  const chevron = (
    <span className={styles.chevron}>
      <Icon name="chevron" size="sm" />
    </span>
  )
  const select = (
    <span className={styles.box}>
      <select
        id={id}
        className={styles.select}
        aria-label={variant === 'plain' ? label : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {items}
      </select>
      {chevron}
    </span>
  )
  if (variant === 'plain') return select
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      {select}
    </div>
  )
}
