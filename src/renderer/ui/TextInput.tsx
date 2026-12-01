import { useId } from 'react'
import { Icon } from './Icon'
import styles from './TextInput.module.css'

/**
 * 名前の付いた1行の入力欄（component-frontend.md 2.3）。
 * field は名前を上に出す形。search は虫めがねの印を付け、名前を欄の中に書く形（一覧の絞り込み。CR-018）。
 * どちらも検索の欄・選択欄と同じ形（白地・角丸・本文の大きさ。CR-020）。
 * search の名前は、欄の中の薄い文字と読み上げの名前（aria-label）の両方にする
 */
export function TextInput({
  label,
  value,
  onChange,
  secret = false,
  disabled = false,
  maxLength,
  variant = 'field',
}: {
  label: string
  value: string
  onChange: (value: string) => void
  /** 入れた文字を見せない（トークンなど） */
  secret?: boolean
  disabled?: boolean
  maxLength?: number
  variant?: 'field' | 'search'
}) {
  const id = useId()
  if (variant === 'search') {
    return (
      <div className={styles.search}>
        <Icon name="search" tone="mute" />
        <input
          id={id}
          className={styles.searchInput}
          type="text"
          aria-label={label}
          placeholder={label}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          maxLength={maxLength}
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    )
  }
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        className={styles.input}
        type={secret ? 'password' : 'text'}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  )
}
