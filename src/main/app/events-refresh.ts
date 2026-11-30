// 出来事の一覧の送り直し（I-4、component-backend.md 7.、CR-016）。
// 1時間ごとに、発生から30日を過ぎた出来事を消し、出来事の一覧の日数以内の一覧を画面に送り直す（events:reset）。
// 画面は届いた一覧に足すだけで日付では絞らないため、立ち上げたままでも日数を過ぎた出来事を外すには、メインが送り直す。
import type { GitHubEvent } from '../../shared/domain'
import { EVENTS_REFRESH_INTERVAL_MS } from '../core/constants'
import type { Logger } from '../log/logger'

const errorName = (error: unknown) => (error instanceof Error ? error.name : typeof error)

export interface EventsRefreshDeps {
  /** 30日を過ぎた出来事を消す（events-store の purge） */
  purge: () => Promise<unknown>
  /** 出来事の一覧の日数以内の一覧（events-store の listForDisplay） */
  listForDisplay: () => GitHubEvent[]
  /** 画面に送る（events:reset） */
  reset: (events: GitHubEvent[]) => void
  schedule: (callback: () => void, delayMs: number) => () => void
  logger: Logger
}

/** 送り直しを始める。戻り値で止める */
export function startEventsRefresh(deps: EventsRefreshDeps): () => void {
  let cancel = () => {}
  const run = () => {
    cancel = deps.schedule(run, EVENTS_REFRESH_INTERVAL_MS)
    deps
      .purge()
      .catch((error: unknown) =>
        deps.logger.error('store.purge_failed', { error: errorName(error) }),
      )
      .then(() => deps.reset(deps.listForDisplay()))
      .catch((error: unknown) =>
        deps.logger.error('store.refresh_failed', { error: errorName(error) }),
      )
  }
  cancel = deps.schedule(run, EVENTS_REFRESH_INTERVAL_MS)
  return () => cancel()
}
