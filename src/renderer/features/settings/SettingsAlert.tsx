// 設定の節の中の、行にしない知らせ（失敗の理由など。CR-020）。
import type { ReactNode } from 'react'
import styles from './SettingsSection.module.css'

export function SettingsAlert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className={styles.alert}>
      {children}
    </p>
  )
}
