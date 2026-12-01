// 困ったとき（CR-020 で1つの節にまとめた）:
// 「デスクトップ通知が出ないとき」（試しのデスクトップ通知。D-033。中身は features/status の部品で、設定の画面（Page）が渡す）と、
// 使い始めの案内をもう一度（component-frontend.md 2.1 の SettingsPage・3.。案内を開き直すかは画面の中だけの状態で、App が持つ）。
import type { ReactNode } from 'react'
import { useT } from '../../i18n'
import { Button } from '../../ui/Button'
import { SettingsRow } from './SettingsRow'
import { SettingsSection } from './SettingsSection'

export function HelpSection({
  desktopNotificationHelp,
  onRestartOnboarding,
}: {
  desktopNotificationHelp: ReactNode
  onRestartOnboarding: () => void
}) {
  const t = useT()
  return (
    <SettingsSection title={t('settings.help.title')}>
      <SettingsRow
        label={t('settings.desktopNotificationHelp.title')}
        description={t('settings.desktopNotificationHelp.description')}
      >
        {desktopNotificationHelp}
      </SettingsRow>
      <SettingsRow
        label={t('settings.onboarding.title')}
        description={t('settings.onboarding.description')}
      >
        <Button onClick={onRestartOnboarding}>{t('settings.onboarding.restart')}</Button>
      </SettingsRow>
    </SettingsSection>
  )
}
