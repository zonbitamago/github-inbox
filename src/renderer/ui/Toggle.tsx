import { useId } from 'react'
import styles from './Toggle.module.css'

/**
 * オン／オフの切り替え（component-frontend.md 2.3）。チェックボックスを switch として読ませる。
 * checkbox はチェックボックスの形で、名前を右に出す。switch は切り替えスイッチの形で、名前を見せず読み上げの名前だけ付ける
 * （設定の行。名前は行の左に出す。CR-020）
 */
export function Toggle({
  label,
  checked,
  onChange,
  disabled = false,
  variant = 'checkbox',
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
  variant?: 'checkbox' | 'switch'
}) {
  const id = useId()
  if (variant === 'switch') {
    return (
      <input
        type="checkbox"
        role="switch"
        className={styles.switch}
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
    )
  }
  return (
    <div className={styles.field}>
      <input
        id={id}
        type="checkbox"
        role="switch"
        className={styles.input}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
    </div>
  )
}
