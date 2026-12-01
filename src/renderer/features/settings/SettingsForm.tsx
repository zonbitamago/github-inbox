// 設定（component-frontend.md 2.1 の SettingsPage の中身、2.2 の settings）。
// 変えたらすぐ settings:update で頼み、保存ボタンは置かない（component-frontend.md 4.）。出すのはメインから届いた値。
// 「デスクトップ通知が出ないとき」の中身（試しのデスクトップ通知）は features/status の部品で、設定の画面（Page）が渡す（⑭ S6b）。
// 節は6つ（デスクトップ通知・一覧・表示・起動・困ったとき・アカウント）。各節は見出しと、枠で囲んだ行の組（CR-020）。
import { useState, type ReactNode } from 'react'
import type { SettingsPatch } from '../../../shared/ipc-contract'
import { useT } from '../../i18n'
import { useInvoke, useMainSnapshot } from '../../main-store/use-main-store'
import { AccountSection } from './AccountSection'
import { DesktopNotificationSection } from './DesktopNotificationSection'
import { DisplaySection } from './DisplaySection'
import { HelpSection } from './HelpSection'
import { ListsSection } from './ListsSection'
import { LoginItemSection } from './LoginItemSection'
import styles from './SettingsForm.module.css'

export function SettingsForm({
  desktopNotificationHelp,
  onRestartOnboarding,
}: {
  /** 「デスクトップ通知が出ないとき」の節の中身（D-033） */
  desktopNotificationHelp: ReactNode
  onRestartOnboarding: () => void
}) {
  const t = useT()
  const invoke = useInvoke()
  const { appState } = useMainSnapshot()
  const [saveFailed, setSaveFailed] = useState(false)
  if (appState === null) return null
  const { settings } = appState

  const save = async (patch: SettingsPatch) => {
    setSaveFailed(false)
    try {
      const result = await invoke('settings:update', patch)
      if (!result.ok) setSaveFailed(true)
    } catch {
      setSaveFailed(true)
    }
  }

  return (
    <div className={styles.form}>
      {saveFailed ? (
        <p role="alert" className={styles.error}>
          {t('settings.saveFailed')}
        </p>
      ) : null}
      <DesktopNotificationSection
        value={settings.desktopNotification}
        onChange={(desktopNotification) => void save({ desktopNotification })}
      />
      <ListsSection settings={settings} onChange={(patch) => void save(patch)} />
      <DisplaySection
        appearance={settings.appearance}
        language={settings.language}
        onAppearanceChange={(appearance) => void save({ appearance })}
        onLanguageChange={(language) => void save({ language })}
      />
      <LoginItemSection enabled={appState.loginItem.enabled} />
      <HelpSection
        desktopNotificationHelp={desktopNotificationHelp}
        onRestartOnboarding={onRestartOnboarding}
      />
      <AccountSection login={appState.auth.login} />
    </div>
  )
}
