// 設定の画面の1つの節（design-system.md 6.「設定の画面」。CR-020）。見出し（と説明）と、枠で囲んだ行の組（SettingsRow）。
import type { ReactNode } from 'react'
import styles from './SettingsSection.module.css'

export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className={styles.section} aria-label={title}>
      <h2 className={styles.heading}>{title}</h2>
      {description === undefined ? null : <p className={styles.description}>{description}</p>}
      <div className={styles.box}>{children}</div>
    </section>
  )
}
