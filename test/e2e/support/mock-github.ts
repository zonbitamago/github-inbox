// E2E の模擬の GitHub（test-conventions.md 4.5）。手元に HTTP の口を立て、テスト用のビルドのアプリをここに向ける。
// 応答は記録した応答（test/fixtures/github/）を使い、日時を今に合わせてずらして返す（書き換えた応答）。
// 記録は 2026-01-31 を「今」として取ったものなので、その分だけ全部の日時を進める。
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import searchA from '../../fixtures/github/graphql-search-a-involves.json'
import searchB from '../../fixtures/github/graphql-search-b-review-requested.json'
import searchC from '../../fixtures/github/graphql-search-c-own-open.json'
import searchD from '../../fixtures/github/graphql-search-d-reviewed-by.json'
import notificationsAll from '../../fixtures/github/notifications-all.json'
import latestIssueBody from '../../fixtures/github/rest-latest-comment-issue-body.json'
import latestIssueComment from '../../fixtures/github/rest-latest-comment-issue-comment.json'
import latestPrBody from '../../fixtures/github/rest-latest-comment-pr-body.json'
import releasesNone from '../../fixtures/github/rest-releases-latest-none.json'
import recordedTeams from '../../fixtures/github/user-teams.json'
import recordedUser from '../../fixtures/github/user.json'
import {
  RECORDED_EXPANDED_THREAD_IDS,
  recordedExpandResponse,
  recordedGitHubNotificationHeaders,
} from '../../support/github-fixtures'

/** 記録した応答の「今」（日時は 2026-01-01 起点にずらしてある） */
const RECORDED_NOW = Date.parse('2026-01-31T00:00:00Z')
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/

/** 値の中の日時（UTC の ISO 8601）を、offsetMs だけ進める。ミリ秒の有無は元に合わせる */
function shiftDates(value: unknown, offsetMs: number): unknown {
  if (typeof value === 'string') {
    const match = ISO_DATE_TIME.exec(value)
    if (match === null) return value
    const shifted = new Date(Date.parse(value) + offsetMs).toISOString()
    return match[1] === undefined ? shifted.replace(/\.\d{3}Z$/, 'Z') : shifted
  }
  if (Array.isArray(value)) return value.map((item) => shiftDates(item, offsetMs))
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, shiftDates(item, offsetMs)]),
    )
  }
  return value
}

/** 値の中で一番新しい日時 */
function latestDate(value: unknown): number {
  if (typeof value === 'string') return ISO_DATE_TIME.test(value) ? Date.parse(value) : 0
  if (Array.isArray(value)) return Math.max(0, ...value.map(latestDate))
  if (value !== null && typeof value === 'object') {
    return Math.max(0, ...Object.values(value).map(latestDate))
  }
  return 0
}

interface RecordedThread {
  id: string
  updated_at: string
  subject: { title: string; url: string | null }
}

const allThreads = notificationsAll.response.body as RecordedThread[]
const expandedThreads = allThreads.filter((thread) =>
  (RECORDED_EXPANDED_THREAD_IDS as readonly string[]).includes(thread.id),
)

/** スレッドの対象（owner/name#number） */
function subjectKeyOf(thread: RecordedThread): string {
  const match = /\/repos\/([^/]+)\/([^/]+)\/(?:pulls|issues)\/(\d+)$/.exec(thread.subject.url ?? '')
  if (match === null) throw new Error(`記録したスレッド ${thread.id} の対象が読めない`)
  return `${match[1]}/${match[2]}#${match[3]}`
}

/** 記録した分解の応答があるスレッドを、対象の番号で引く */
export function recordedThreadOf(number: number): RecordedThread {
  const thread = expandedThreads.find((item) => subjectKeyOf(item).endsWith(`#${number}`))
  if (thread === undefined) throw new Error(`#${number} のスレッドは記録に無い`)
  return thread
}

/** 記録した「最新のコメント」（latest_comment_url の先。CR-004）を、パスで引く */
const recordedLatestComments = new Map(
  [latestPrBody, latestIssueBody, latestIssueComment].map((recorded) => [
    recorded.request.path,
    recorded,
  ]),
)

/** 最新のコメントを読むパス（PR・issue の本文、issue のコメント） */
const LATEST_COMMENT_PATH =
  /^\/repos\/[^/]+\/[^/]+\/(?:pulls\/\d+|issues\/\d+|issues\/comments\/\d+)$/

/** 検索語の先頭で、どの検索かを見分ける（test/integration/pr-list.test.ts と同じ） */
function recordedSearch(q: string) {
  if (q.startsWith('is:pr involves:@me ')) return searchA
  if (q.startsWith('is:pr review-requested:@me ')) return searchB
  if (q.startsWith('is:pr is:open author:@me ')) return searchC
  if (q.startsWith('is:pr reviewed-by:@me ')) return searchD
  return undefined
}

export interface MockGitHub {
  /** アプリを向ける先（http://127.0.0.1:<port>） */
  origin: string
  /** 受けた問い合わせ（メソッドとパス） */
  received: string[]
  /** 想定していない問い合わせ（模擬の GitHub が答えられなかったもの） */
  unexpected: string[]
  /** このスレッドを、最初の GitHub の通知から外しておく（後で deliver で届ける） */
  withhold(threadId: string): void
  /** 外しておいたスレッドを、今更新されたものとして次の GitHub の通知から返す */
  deliver(threadId: string): void
  /** GitHub の通知の問い合わせに、この状態コードで答える（受け取れていない表示を見るため） */
  failGitHubNotifications(status: number): void
  /** PR の検索で、この番号の PR の題名を変えて返す（リロードを見るため） */
  renamePullRequest(number: number, title: string): void
  close(): Promise<void>
}

export async function startMockGitHub(): Promise<MockGitHub> {
  const baseOffset = Date.now() - RECORDED_NOW
  const withheld = new Set<string>()
  /** 届けたスレッドと、届けた時刻 */
  const delivered = new Map<string, number>()
  const renamed = new Map<number, string>()
  let githubNotificationsStatus: number | undefined
  const received: string[] = []
  const unexpected: string[] = []

  const servedThreads = () =>
    expandedThreads
      .filter((thread) => !withheld.has(thread.id) || delivered.has(thread.id))
      .map((thread) => {
        const deliveredAt = delivered.get(thread.id)
        const shifted = shiftDates(thread, baseOffset) as RecordedThread
        return deliveredAt === undefined
          ? shifted
          : {
              ...shifted,
              updated_at: new Date(deliveredAt).toISOString().replace(/\.\d{3}Z$/, 'Z'),
            }
      })

  /** 分解の応答。届けたスレッドの対象は、一番新しい出来事が届けた時刻になるようにずらす */
  const expandResponse = (variables: Record<string, unknown>) => {
    const { data } = recordedExpandResponse(variables)
    const shifted: Record<string, unknown> = {}
    for (const [alias, subject] of Object.entries(data)) {
      const index = /^t(\d+)$/.exec(alias)?.[1]
      const key =
        index === undefined
          ? undefined
          : `${String(variables[`o${index}`])}/${String(variables[`r${index}`])}#${String(variables[`n${index}`])}`
      const thread = expandedThreads.find((item) => subjectKeyOf(item) === key)
      const deliveredAt = thread === undefined ? undefined : delivered.get(thread.id)
      const offset =
        deliveredAt === undefined ? baseOffset : deliveredAt - 1000 - latestDate(subject)
      shifted[alias] = shiftDates(subject, offset)
    }
    return { data: shifted }
  }

  const searchResponse = (q: string) => {
    const recorded = recordedSearch(q)
    if (recorded === undefined) return undefined
    const body = shiftDates(structuredClone(recorded.response.body), baseOffset) as {
      data: { search: { nodes: { number: number; title: string }[] } }
    }
    for (const node of body.data.search.nodes) {
      node.title = renamed.get(node.number) ?? node.title
    }
    return { body, headers: recorded.response.headers }
  }

  const send = (
    response: ServerResponse,
    status: number,
    body: unknown,
    headers: Record<string, string> = {},
  ) => {
    response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', ...headers })
    response.end(body === undefined ? undefined : JSON.stringify(body))
  }

  const handle = async (request: IncomingMessage, response: ServerResponse) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    const route = `${request.method ?? ''} ${url.pathname}`
    received.push(route)
    if (route === 'GET /user') {
      send(response, 200, recordedUser.response.body, recordedUser.response.headers)
      return
    }
    if (route === 'GET /user/teams') {
      send(response, 200, recordedTeams.response.body)
      return
    }
    if (route === 'GET /notifications') {
      if (githubNotificationsStatus !== undefined) {
        send(response, githubNotificationsStatus, { message: 'Server Error' })
        return
      }
      const threads = servedThreads()
      const etag = `W/"e2e-${String(latestDate(threads))}-${String(threads.length)}"`
      const headers = { ...recordedGitHubNotificationHeaders(), etag }
      if (request.headers['if-none-match'] === etag) {
        send(response, 304, undefined, headers)
        return
      }
      send(response, 200, threads, headers)
      return
    }
    if (request.method === 'GET' && LATEST_COMMENT_PATH.test(url.pathname)) {
      // 記録に無い対象は 404（GitHub の「見つからない」と同じ。アプリは対象の作者で代える。CR-004）
      const recorded = recordedLatestComments.get(url.pathname)
      if (recorded === undefined) send(response, 404, { message: 'Not Found' })
      else
        send(
          response,
          200,
          shiftDates(recorded.response.body, baseOffset),
          recorded.response.headers,
        )
      return
    }
    if (route === 'GET /repos/zonbitamago/github-inbox/releases/latest') {
      send(response, 404, releasesNone.response.body, releasesNone.response.headers)
      return
    }
    if (route === 'POST /graphql') {
      const chunks: Buffer[] = []
      for await (const chunk of request) chunks.push(chunk as Buffer)
      const { variables } = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
        variables: Record<string, unknown>
      }
      const q = variables['q']
      if (typeof q === 'string') {
        const search = searchResponse(q)
        if (search !== undefined) {
          send(response, 200, search.body, search.headers)
          return
        }
      } else {
        send(response, 200, expandResponse(variables), { 'x-ratelimit-resource': 'graphql' })
        return
      }
    }
    unexpected.push(route)
    send(response, 404, { message: 'Not Found' })
  }

  const server = createServer((request, response) => {
    handle(request, response).catch(() => send(response, 500, { message: 'mock failed' }))
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address() as AddressInfo

  return {
    origin: `http://127.0.0.1:${String(port)}`,
    received,
    unexpected,
    withhold: (threadId) => withheld.add(threadId),
    deliver: (threadId) => delivered.set(threadId, Date.now()),
    failGitHubNotifications: (status) => {
      githubNotificationsStatus = status
    },
    renamePullRequest: (number, title) => renamed.set(number, title),
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((error) => (error === undefined ? resolve() : reject(error))),
      ),
  }
}
