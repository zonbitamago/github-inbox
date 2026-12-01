// 設定の節の中の1行（design-system.md 6.「設定の画面」。CR-020）。左に項目名と説明、右に操作。狭いときは操作を次の行に回す。
// 読み上げでは項目名を名前にした group にする。
import { useId, type ReactNode } from 'react'
import styles from './SettingsSection.module.css'

export function SettingsRow({
  label,
  description,
  children,
}: {
  label: string
  description?: ReactNode
  children: ReactNode
}) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={styles.row}>
      <div className={styles.text}>
        <span id={id}>{label}</span>
        {description === undefined ? null : (
          <span className={styles.rowDescription}>{description}</span>
        )}
      </div>
      <div className={styles.control}>{children}</div>
    </div>
  )
}
