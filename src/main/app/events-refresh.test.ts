import { describe, expect, it } from 'vitest'
import { createFakeTimer } from '../../../test/support/fake-timer'
import { createMemoryLogger } from '../../../test/support/memory-logger'
import type { GitHubEvent } from '../../shared/domain'
import { EVENTS_REFRESH_INTERVAL_MS } from '../core/constants'
import { startEventsRefresh } from './events-refresh'

const EVENT: GitHubEvent = {
  id: 'IC_example',
  type: 'comment',
  target: {
    kind: 'pull_request',
    repository: 'example-org/app',
    number: 101,
    title: 'ログイン画面の文言を直す',
    url: 'https://github.com/example-org/app/pull/101',
  },
  actor: { login: 'bob', isBot: false },
  occurredAt: '2026-11-30T00:00:00Z',
  url: 'https://github.com/example-org/app/pull/101#issuecomment-1',
  receivedAt: '2026-11-30T00:00:01Z',
}

/** 削除（Promise）の後に送り直すため、片付くのを待つ */
const settle = () => new Promise((resolve) => setTimeout(resolve, 0))

// CR-016、I-4: 1時間ごとに30日を過ぎた出来事を消し、一覧の日数以内の一覧を送り直す
describe('出来事の一覧の送り直し', () => {
  it('1時間ごとに削除し、消したものが無くても日数以内の一覧を送り直す', async () => {
    const timer = createFakeTimer()
    const calls: string[] = []
    const sent: GitHubEvent[][] = []
    startEventsRefresh({
      purge: () => {
        calls.push('purge')
        return Promise.resolve(false)
      },
      listForDisplay: () => {
        calls.push('list')
        return [EVENT]
      },
      reset: (events) => sent.push(events),
      schedule: (callback, delayMs) => timer.schedule(callback, delayMs),
      logger: createMemoryLogger(),
    })
    expect(timer.pendingDelay()).toBe(EVENTS_REFRESH_INTERVAL_MS)
    expect(sent).toEqual([])

    expect(timer.runNext()).toBe(EVENTS_REFRESH_INTERVAL_MS)
    await settle()
    expect(calls).toEqual(['purge', 'list'])
    expect(sent).toEqual([[EVENT]])
    // 次の1時間も決めてある
    expect(timer.pendingDelay()).toBe(EVENTS_REFRESH_INTERVAL_MS)

    timer.runNext()
    await settle()
    expect(sent).toHaveLength(2)
  })

  it('削除に失敗しても、ログに残して一覧を送り直す', async () => {
    const timer = createFakeTimer()
    const logger = createMemoryLogger()
    const sent: GitHubEvent[][] = []
    startEventsRefresh({
      purge: () => Promise.reject(new TypeError('書けない')),
      listForDisplay: () => [],
      reset: (events) => sent.push(events),
      schedule: (callback, delayMs) => timer.schedule(callback, delayMs),
      logger,
    })
    timer.runNext()
    await settle()
    expect(sent).toEqual([[]])
    expect(logger.entries).toEqual([
      { level: 'error', kind: 'store.purge_failed', fields: { error: 'TypeError' } },
    ])
  })

  it('送り直しに失敗しても、ログに残して次の1時間も動かす', async () => {
    const timer = createFakeTimer()
    const logger = createMemoryLogger()
    startEventsRefresh({
      purge: () => Promise.resolve(false),
      listForDisplay: () => {
        throw new RangeError('読めない')
      },
      reset: () => undefined,
      schedule: (callback, delayMs) => timer.schedule(callback, delayMs),
      logger,
    })
    timer.runNext()
    await settle()
    expect(logger.entries).toEqual([
      { level: 'error', kind: 'store.refresh_failed', fields: { error: 'RangeError' } },
    ])
    expect(timer.pendingDelay()).toBe(EVENTS_REFRESH_INTERVAL_MS)
  })

  it('止めたら、次を動かさない', () => {
    const timer = createFakeTimer()
    const stop = startEventsRefresh({
      purge: () => Promise.resolve(false),
      listForDisplay: () => [],
      reset: () => undefined,
      schedule: (callback, delayMs) => timer.schedule(callback, delayMs),
      logger: createMemoryLogger(),
    })
    stop()
    expect(timer.pending()).toBe(0)
  })

  it('間隔は1時間', () => {
    expect(EVENTS_REFRESH_INTERVAL_MS).toBe(60 * 60 * 1000)
  })
})
