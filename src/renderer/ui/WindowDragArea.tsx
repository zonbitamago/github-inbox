import styles from './WindowDragArea.module.css'

/**
 * 掴んで窓を動かす場所（Mac だけ。上の帯の高さ）。Mac はタイトルバーを隠しているため、
 * 上の帯（TitleBar）を置かない画面（使い始めの案内の左右の列。CR-019）の上端に置く。Windows は OS の枠があるので出さない
 */
export function WindowDragArea() {
  return <div className={styles.area} aria-hidden="true" />
}
