import { Icon, type IconName } from './Icon'
import styles from './IconButton.module.css'

/**
 * 文字の無い、アイコンだけのボタン（design-system.md 6.。CR-018）。上の帯の設定のボタンに使う。
 * 読み上げの名前（label）を必ず付け、指したときにも同じ名前を出す
 */
export function IconButton({
  icon,
  label,
  onClick,
}: {
  icon: IconName
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  )
}
