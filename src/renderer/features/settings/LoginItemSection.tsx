// 起動: 自動起動（F-25、AC-27）。OS のログイン項目を変え、メインが読み直した値（AppState.loginItem）で出す。
// 項目名と切り替えスイッチを1行に並べる（CR-020）。
import { useState } from 'react'
import { useT } from '../../i18n'
import { useInvoke } from '../../main-store/use-main-store'
import { Toggle } from '../../ui/Toggle'
import { SettingsAlert } from './SettingsAlert'
import { SettingsRow } from './SettingsRow'
import { SettingsSection } from './SettingsSection'

export function LoginItemSection({ enabled }: { enabled: boolean }) {
  const t = useT()
  const invoke = useInvoke()
  const [failed, setFailed] = useState(false)

  const change = async (next: boolean) => {
    setFailed(false)
    try {
      const result = await invoke('loginItem:set', { enabled: next })
      if (!result.ok) setFailed(true)
    } catch {
      setFailed(true)
    }
  }

  return (
    <SettingsSection title={t('settings.startup.title')}>
      <SettingsRow label={t('settings.loginItem.label')}>
        <Toggle
          variant="switch"
          label={t('settings.loginItem.label')}
          checked={enabled}
          onChange={(next) => void change(next)}
        />
      </SettingsRow>
      {failed ? <SettingsAlert>{t('settings.loginItem.failed')}</SettingsAlert> : null}
    </SettingsSection>
  )
}
