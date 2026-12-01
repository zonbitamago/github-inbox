// 使い始めの案内の手順3「GitHub の通知設定を確かめる」の中身（component-frontend.md 3.、F-36 (3)）。
// 確かめる項目と、設定ページ（https://github.com/settings/notifications）を開くボタン。開くのはメインが URL を確かめてから（I-8）。
// 項目は、GitHub の設定の名前（訳さない）・理由・どうするかの行で並べる（design-system.md 6.。CR-019）。
import { useState } from 'react'
import type { MessageKey } from '../../i18n'
import { useT } from '../../i18n'
import { useInvoke } from '../../main-store/use-main-store'
import { Badge } from '../../ui/Badge'
import { Button } from '../../ui/Button'
import styles from './onboarding.module.css'

const GITHUB_NOTIFICATION_SETTINGS_URL = 'https://github.com/settings/notifications'

/** 確かめる項目（component-frontend.md 3. の手順3） */
const ITEMS: readonly { name: MessageKey; reason: MessageKey; on: boolean }[] = [
  {
    name: 'onboarding.githubSettings.participating.name',
    reason: 'onboarding.githubSettings.participating.reason',
    on: true,
  },
  {
    name: 'onboarding.githubSettings.actions.name',
    reason: 'onboarding.githubSettings.actions.reason',
    on: true,
  },
  {
    name: 'onboarding.githubSettings.failedOnly.name',
    reason: 'onboarding.githubSettings.failedOnly.reason',
    on: false,
  },
]

export function GitHubSettingsStep({ onOpened }: { onOpened: () => void }) {
  const t = useT()
  const invoke = useInvoke()
  const [openFailed, setOpenFailed] = useState(false)

  const open = async () => {
    setOpenFailed(false)
    try {
      const result = await invoke('shell:openGitHub', { url: GITHUB_NOTIFICATION_SETTINGS_URL })
      if (result.ok) onOpened()
      else setOpenFailed(true)
    } catch {
      setOpenFailed(true)
    }
  }

  return (
    <>
      <p>{t('onboarding.githubSettings.intro')}</p>
      <ul className={styles.settings}>
        {ITEMS.map((item) => (
          <li key={item.name} className={styles.setting}>
            <span className={styles.settingText}>
              <span className={styles.settingName}>{t(item.name)}</span>
              <span className={styles.settingReason}>{t(item.reason)}</span>
            </span>
            <Badge tone={item.on ? 'primary' : 'neutral'}>
              {t(item.on ? 'onboarding.githubSettings.onGitHub' : 'onboarding.githubSettings.off')}
            </Badge>
          </li>
        ))}
      </ul>
      <div>
        <Button icon="external" onClick={() => void open()}>
          {t('onboarding.githubSettings.open')}
        </Button>
      </div>
      {openFailed ? (
        <p role="alert" className={styles.error}>
          {t('onboarding.githubSettings.openFailed')}
        </p>
      ) : null}
    </>
  )
}
