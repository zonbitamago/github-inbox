// キーチェーンの案内（component-frontend.md 2.1 の KeychainNoticePage、F-36 (5)、auth-flow.md 4.）。
// 版を上げた後、トークンを読み出す前に出す。手順が1つの画面なので、真ん中のカードに置く（CR-019）。
// 案内するボタンは「常に許可」（⑭ S7a で確かめた。「許可」だと同じ版でも開くたびに確認が出る。CR-014・D-037）。
import { useState } from 'react'
import { useT } from '../../i18n'
import { useInvoke } from '../../main-store/use-main-store'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { TitleBar } from '../../ui/TitleBar'
import styles from './KeychainNoticePage.module.css'

export function KeychainNoticePage() {
  const t = useT()
  const invoke = useInvoke()
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  const proceed = async () => {
    setBusy(true)
    setFailed(false)
    try {
      // ここでキーチェーンの確認が出る。読み出せたかどうかは state:changed で画面が切り替わる
      const result = await invoke('auth:continueAfterKeychainNotice')
      if (!result.ok) setFailed(true)
    } catch {
      setFailed(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={styles.page}>
      {/* Mac はタイトルバーを隠しているため、上の帯の代わりを置く（CR-018） */}
      <TitleBar macOnly />
      <main className={styles.main}>
        <Card>
          <h1 className={styles.title}>{t('keychainNotice.title')}</h1>
          <p>{t('keychainNotice.body')}</p>
          <div>
            <Button variant="primary" onClick={() => void proceed()} disabled={busy}>
              {t('keychainNotice.continue')}
            </Button>
          </div>
          {failed ? (
            <p role="alert" className={styles.error}>
              {t('keychainNotice.failed')}
            </p>
          ) : null}
        </Card>
      </main>
    </div>
  )
}
