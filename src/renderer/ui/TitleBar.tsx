// 画面の上の帯（design-system.md 2.1 の color-toolbar・4. の space-toolbar。CR-018）。
// Mac はタイトルバーを隠しているため（src/main/app/window.ts）、この帯がタイトルバーを兼ねる:
// 帯を掴んで窓を動かせ、左に信号のボタンの分を空ける（html の data-platform="darwin" のとき。App が付ける）。
// macOnly は、ほかに上の帯を持たない画面（使い始めの案内など）で、Mac のときだけ出す帯。
import type { ReactNode } from 'react'
import styles from './TitleBar.module.css'

export function TitleBar({
  children,
  macOnly = false,
}: {
  children?: ReactNode
  macOnly?: boolean
}) {
  return <div className={macOnly ? `${styles.bar} ${styles.macOnly}` : styles.bar}>{children}</div>
}
