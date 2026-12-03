// 出来事の一覧の絞り込みの帯（component-frontend.md 2.2 の EventFilterBar。文字・種類・リポジトリ。F-13）。
// 種類・リポジトリは複数選べる（D-041）。
import { EVENT_TYPES, type EventType } from '../../../shared/domain'
import { fillMessage, useT } from '../../i18n'
import { Button } from '../../ui/Button'
import { MultiSelect } from '../../ui/MultiSelect'
import { TextInput } from '../../ui/TextInput'
import { NO_FILTER, isFiltering, type EventFilter } from './filter-events'
import styles from './EventFilterBar.module.css'

const isEventType = (value: string): value is EventType =>
  EVENT_TYPES.some((type) => type === value)

/** リポジトリの選択肢。一覧から消えても、選んでいるものは外せるように残す（名前の順） */
const repositoryChoices = (repositories: readonly string[], chosen: readonly string[]) =>
  [...new Set([...repositories, ...chosen])].toSorted((a, b) => a.localeCompare(b))

export function EventFilterBar({
  filter,
  repositories,
  onChange,
}: {
  filter: EventFilter
  repositories: readonly string[]
  onChange: (filter: EventFilter) => void
}) {
  const t = useT()
  const common = {
    noneLabel: t('common.all'),
    manyLabel: (count: number) => fillMessage(t('common.selectedCount'), { count }),
  }
  return (
    <div role="search" aria-label={t('eventList.filter.label')} className={styles.bar}>
      <div className={styles.text}>
        <TextInput
          variant="search"
          label={t('eventList.filter.text')}
          value={filter.text}
          onChange={(text) => onChange({ ...filter, text })}
        />
      </div>
      <MultiSelect
        {...common}
        label={t('eventList.filter.type')}
        values={filter.types}
        options={EVENT_TYPES.map((type) => ({ value: type, label: t(`eventType.${type}`) }))}
        onChange={(values) => onChange({ ...filter, types: values.filter(isEventType) })}
      />
      <MultiSelect
        {...common}
        label={t('eventList.filter.repository')}
        values={filter.repositories}
        options={repositoryChoices(repositories, filter.repositories).map((repository) => ({
          value: repository,
          label: repository,
        }))}
        onChange={(values) => onChange({ ...filter, repositories: values })}
      />
      {isFiltering(filter) ? (
        <Button variant="ghost" onClick={() => onChange(NO_FILTER)}>
          {t('eventList.filter.clear')}
        </Button>
      ) : null}
    </div>
  )
}
