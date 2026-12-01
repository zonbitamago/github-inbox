// アイコン（design-system.md 6.。CR-018）。部品（npm のパッケージ）は足さず、線で描いた SVG をここに直接書く。
// 色は currentColor。tone で意味の色にする。大きさは CSS のトークン（design-system.md 4.）。
// 飾りなので読み上げない（aria-hidden）。文字の無いボタンは、ボタンの側に読み上げの名前を付ける。
import type { ReactNode } from 'react'
import styles from './Icon.module.css'

export type IconName =
  | 'reload'
  | 'settings'
  | 'copy'
  | 'search'
  | 'chevron'
  | 'pr-open'
  | 'pr-waiting'
  | 'pr-draft'
  | 'pr-merged'
  | 'pr-closed'
  | 'eye'
  | 'check'
  | 'cross'
  | 'comment'
  | 'mention'
  | 'assign'
  | 'ci'
  | 'app'
  | 'external'
  | 'shield'
  | 'back'

/** アイコンの色（design-system.md 6.「行の印」）。inherit は周りの文字の色のまま */
export type IconTone = 'inherit' | 'mute' | 'primary' | 'danger' | 'success'

// 座標は viewBox（24×24）の中の絵の形で、トークンにしない（design-system.md 5.）
const RING = <circle cx="12" cy="12" r="8" />

const SHAPES: Record<IconName, ReactNode> = {
  reload: (
    <>
      <path d="M20 12a8 8 0 1 1-2.4-5.7" />
      <path d="M20 4v5h-5" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-4-4" />
    </>
  ),
  chevron: <path d="M6 9l6 6 6-6" />,
  'pr-open': RING,
  'pr-waiting': (
    <>
      {RING}
      <circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none" />
    </>
  ),
  'pr-draft': <circle cx="12" cy="12" r="8" strokeDasharray="3 3" />,
  'pr-merged': (
    <>
      {RING}
      <path d="M8.5 12.5l2.5 2.5 4.5-5" />
    </>
  ),
  'pr-closed': (
    <>
      {RING}
      <path d="M9.5 9.5l5 5M14.5 9.5l-5 5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  cross: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  comment: <path d="M4 5h16v11H10l-6 4z" />,
  mention: (
    <>
      <circle cx="12" cy="12" r="3.5" />
      <path d="M15.5 8.5v4.5a2.75 2.75 0 0 0 5.5 0V12a9 9 0 1 0-3.6 7.2" />
    </>
  ),
  assign: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20.5c1-3.8 4-5.5 7.5-5.5s6.5 1.7 7.5 5.5" />
    </>
  ),
  ci: RING,
  // 使い始めの案内（CR-019）
  app: (
    <>
      <path d="M3 13l3-8h12l3 8v6H3z" />
      <path d="M3 13h5l1 2h6l1-2h5" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  back: <path d="M15 6l-6 6 6 6" />,
}

export function Icon({
  name,
  tone = 'inherit',
  size = 'md',
}: {
  name: IconName
  tone?: IconTone
  /** md は 16px（行の印・ボタン）、sm は 12px（選択欄の印） */
  size?: 'sm' | 'md'
}) {
  return (
    <svg
      className={`${styles.icon} ${styles[size]} ${styles[tone]}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon={name}
    >
      {SHAPES[name]}
    </svg>
  )
}
