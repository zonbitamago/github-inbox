// PR の一覧の絞り込みの帯（component-frontend.md 2.2 の PrFilterBar。文字・状態・リポジトリ・自分待ちの理由。F-18）。
// 理由には「自分待ちの理由あり（どれか1つ）」も入れる（AC-22）。状態・リポジトリ・理由は複数選べる（D-041）。
import { PULL_REQUEST_STATES, WAITING_REASONS, type PullRequestState } from '../../../shared/domain'
import { fillMessage, useT } from '../../i18n'
import { Button } from '../../ui/Button'
import { MultiSelect } from '../../ui/MultiSelect'
import { TextInput } from '../../ui/TextInput'
import { ANY_REASON, NO_FILTER, isFiltering, type PrFilter, type ReasonFilter } from './filter-prs'
import styles from './PrFilterBar.module.css'

const isState = (value: string): value is PullRequestState =>
  PULL_REQUEST_STATES.some((state) => state === value)

const isReason = (value: string): value is ReasonFilter =>
  value === ANY_REASON || WAITING_REASONS.some((reason) => reason === value)

/** リポジトリの選択肢。一覧から消えても、選んでいるものは外せるように残す（名前の順） */
const repositoryChoices = (repositories: readonly string[], chosen: readonly string[]) =>
  [...new Set([...repositories, ...chosen])].toSorted((a, b) => a.localeCompare(b))

export function PrFilterBar({
  filter,
  repositories,
  onChange,
}: {
  filter: PrFilter
  repositories: readonly string[]
  onChange: (filter: PrFilter) => void
}) {
  const t = useT()
  const common = {
    noneLabel: t('common.all'),
    manyLabel: (count: number) => fillMessage(t('common.selectedCount'), { count }),
  }
  return (
    <div role="search" aria-label={t('prList.filter.label')} className={styles.bar}>
      <div className={styles.text}>
        <TextInput
          variant="search"
          label={t('prList.filter.text')}
          value={filter.text}
          onChange={(text) => onChange({ ...filter, text })}
        />
      </div>
      <MultiSelect
        {...common}
        label={t('prList.filter.state')}
        values={filter.states}
        options={PULL_REQUEST_STATES.map((state) => ({
          value: state,
          label: t(`prState.${state}`),
        }))}
        onChange={(values) => onChange({ ...filter, states: values.filter(isState) })}
      />
      <MultiSelect
        {...common}
        label={t('prList.filter.repository')}
        values={filter.repositories}
        options={repositoryChoices(repositories, filter.repositories).map((repository) => ({
          value: repository,
          label: repository,
        }))}
        onChange={(values) => onChange({ ...filter, repositories: values })}
      />
      <MultiSelect
        {...common}
        label={t('prList.filter.reason')}
        values={filter.reasons}
        options={[
          { value: ANY_REASON, label: t('prList.filter.anyReason') },
          ...WAITING_REASONS.map((reason) => ({
            value: reason,
            label: t(`waitingReason.${reason}`),
          })),
        ]}
        onChange={(values) => onChange({ ...filter, reasons: values.filter(isReason) })}
      />
      {isFiltering(filter) ? (
        <Button variant="ghost" onClick={() => onChange(NO_FILTER)}>
          {t('prList.filter.clear')}
        </Button>
      ) : null}
    </div>
  )
}
