import type { ReactNode } from 'react'
import styles from './Card.module.css'

/**
 * 手順が1つしかない画面の、真ん中のカード（design-system.md 6.。CR-019）。
 * 薄い地（color-surface）が残りの高さを埋め、その上の真ん中に白いカードを置く
 */
export function Card({ children }: { children: ReactNode }) {
  return (
    <div className={styles.backdrop}>
      <div className={styles.card}>{children}</div>
    </div>
  )
}
