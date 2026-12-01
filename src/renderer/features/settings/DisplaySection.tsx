// 表示: 画面の配色（F-35、AC-44。CR-012）と表示言語（F-26、AC-28）。CR-020 で1つの節にまとめた。
// 配色の値はメインが OS の外観に上書きし（nativeTheme.themeSource）、画面の配色は prefers-color-scheme で切り替わる。
// 画面はここで選ばせるだけで、配色を切り替える処理を持たない。言語の名前は、どちらの言語で出していてもその言語の名前で出す。
import { APPEARANCES, LANGUAGES, type Appearance, type Language } from '../../../shared/domain'
import { useT } from '../../i18n'
import { Select } from '../../ui/Select'
import { SettingsRow } from './SettingsRow'
import { SettingsSection } from './SettingsSection'

const isAppearance = (value: string): value is Appearance =>
  APPEARANCES.some((appearance) => appearance === value)

const isLanguage = (value: string): value is Language =>
  LANGUAGES.some((language) => language === value)

export function DisplaySection({
  appearance,
  language,
  onAppearanceChange,
  onLanguageChange,
}: {
  appearance: Appearance
  language: Language
  onAppearanceChange: (appearance: Appearance) => void
  onLanguageChange: (language: Language) => void
}) {
  const t = useT()
  return (
    <SettingsSection title={t('settings.display.title')}>
      <SettingsRow label={t('settings.appearance.label')}>
        <Select
          variant="plain"
          label={t('settings.appearance.label')}
          value={appearance}
          options={APPEARANCES.map((value) => ({ value, label: t(`appearance.${value}`) }))}
          onChange={(next) => {
            if (isAppearance(next)) onAppearanceChange(next)
          }}
        />
      </SettingsRow>
      <SettingsRow label={t('settings.language.label')}>
        <Select
          variant="plain"
          label={t('settings.language.label')}
          value={language}
          options={LANGUAGES.map((value) => ({ value, label: t(`language.${value}`) }))}
          onChange={(next) => {
            if (isLanguage(next)) onLanguageChange(next)
          }}
        />
      </SettingsRow>
    </SettingsSection>
  )
}
