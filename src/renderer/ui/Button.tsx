import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import styles from './Button.module.css'

/**
 * ボタン（component-frontend.md 2.3）。文字は必ず出し、アイコンは文字の前に添えるだけ（design-system.md 6.。CR-018）。
 * primary は主な操作（1つの画面に1つ）、secondary はそれ以外。ghost は一覧の中の小さな操作（リンクのコピー・リロードなど）。
 * quiet は押せるが勧めない操作（主なボタンの隣の「飛ばす」など。CR-020）。
 * 送信は form の onSubmit で受ける
 */
export function Button({
  children,
  onClick,
  variant = 'secondary',
  icon,
  disabled = false,
  submit = false,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'quiet'
  icon?: IconName
  disabled?: boolean
  submit?: boolean
}) {
  const className = styles[variant]
  const content = (
    <>
      {icon === undefined ? null : <Icon name={icon} />}
      {children}
    </>
  )
  return submit ? (
    <button type="submit" className={className} disabled={disabled}>
      {content}
    </button>
  ) : (
    <button type="button" className={className} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  )
}
