import { describe, expect, it } from 'vitest'
import {
  VIEWER,
  searchInvolves,
  searchOwnOpen,
  searchReviewRequested,
  searchReviewedByViewer,
} from '../../../test/support/github-fixtures'
import { PullRequestItemSchema } from '../../shared/domain'
import type {
  GhSearchPullRequest,
  GhSearchPullRequestStatus,
  GhSearchPullRequestViewerReview,
} from './github-shapes'
import { buildPrList, toPullRequestState } from './waiting-reasons'

const OWN_OPEN_APPROVED = 'PR_nxduzdVbTjmaCuCDlOddDi' // #101。検索 C で reviewDecision が APPROVED、利用者がアサイン

function build(
  overrides: {
    involves?: GhSearchPullRequest[]
    reviewRequested?: GhSearchPullRequest[]
    ownOpen?: GhSearchPullRequestStatus[]
    reviewedByViewer?: GhSearchPullRequestViewerReview[]
  } = {},
) {
  return buildPrList({
    viewer: VIEWER,
    involves: overrides.involves ?? searchInvolves(),
    reviewRequested: overrides.reviewRequested ?? searchReviewRequested(),
    ownOpen: overrides.ownOpen ?? searchOwnOpen(),
    reviewedByViewer: overrides.reviewedByViewer ?? searchReviewedByViewer(),
  })
}

function itemOf(items: ReturnType<typeof build>, id: string) {
  const item = items.find((candidate) => candidate.id === id)
  if (item === undefined) throw new Error(`${id} が一覧に無い`)
  return item
}

/** 検索 C の1件を書き換える（書き換えた応答） */
function ownOpenWith(change: Partial<GhSearchPullRequestStatus>): GhSearchPullRequestStatus[] {
  return searchOwnOpen().map((node) =>
    node.id === OWN_OPEN_APPROVED ? { ...node, ...change } : node,
  )
}

describe('PR の状態の変換（domain-model.md 4.3）', () => {
  it.each([
    ['OPEN', false, 'open'],
    ['OPEN', true, 'draft'],
    ['MERGED', false, 'merged'],
    ['CLOSED', false, 'closed'],
    ['CLOSED', true, 'closed'],
  ])('%s・下書き %s → %s', (state, isDraft, expected) => {
    expect(toPullRequestState(state, isDraft)).toBe(expected)
  })
})

describe('PR の一覧（github-api.md 5.）', () => {
  it('検索 A と B を合わせ、同じ PR は1つにする', () => {
    const ids = new Set([...searchInvolves(), ...searchReviewRequested()].map((node) => node.id))
    const items = build()
    expect(items).toHaveLength(ids.size)
    expect(new Set(items.map((item) => item.id)).size).toBe(items.length)
  })

  it('B にだけある PR も一覧に入る', () => {
    const onlyB = { ...searchReviewRequested()[0]!, id: 'PR_onlyInSearchB' }
    expect(build({ reviewRequested: [onlyB] }).map((item) => item.id)).toContain('PR_onlyInSearchB')
  })

  it('更新の新しい順に並べる', () => {
    const times = build().map((item) => item.updatedAt)
    expect(times).toEqual(times.toSorted().reverse())
  })

  it('どの行も PullRequestItem の形（I-3）', () => {
    for (const item of build()) {
      expect(PullRequestItemSchema.safeParse(item).success).toBe(true)
    }
  })

  it('作者が消えたアカウントなら ghost（書き換えた応答）', () => {
    const involves = searchInvolves().map((node, index) =>
      index === 0 ? { ...node, author: null } : node,
    )
    const first = involves[0]!
    expect(itemOf(build({ involves }), first.id).author).toEqual({ login: 'ghost', isBot: false })
  })

  it('bot が作った PR は isBot', () => {
    const involves = searchInvolves().map((node, index) =>
      index === 0 ? { ...node, author: { login: 'example-bot', __typename: 'Bot' } } : node,
    )
    expect(itemOf(build({ involves }), involves[0]!.id).author).toEqual({
      login: 'example-bot',
      isBot: true,
    })
  })
})

describe('自分待ちの理由（domain-model.md 4.3）', () => {
  it('WR-0: open でない PR には付けない（利用者がアサインされた merged の PR）', () => {
    const merged = searchInvolves().find(
      (node) =>
        node.state === 'MERGED' &&
        node.assignees.nodes.some((assignee) => assignee.login === VIEWER),
    )!
    expect(itemOf(build(), merged.id).waitingReasons).toEqual([])
  })

  it('WR-0: 下書きの PR には付けない（書き換えた応答）', () => {
    const involves = searchInvolves().map((node) =>
      node.id === OWN_OPEN_APPROVED ? { ...node, isDraft: true } : node,
    )
    expect(itemOf(build({ involves }), OWN_OPEN_APPROVED).waitingReasons).toEqual([])
  })

  it('WR-1: 検索 B にある PR は review_pending', () => {
    const requested = searchReviewRequested()[0]!
    expect(itemOf(build(), requested.id).waitingReasons).toContain('review_pending')
  })

  it('WR-3・WR-5: reviewDecision が APPROVED で利用者がアサイン → 表示の順に approved・assigned', () => {
    expect(itemOf(build(), OWN_OPEN_APPROVED).waitingReasons).toEqual(['approved', 'assigned'])
  })

  it.each([
    [
      'WR-2: reviewDecision が CHANGES_REQUESTED',
      { reviewDecision: 'CHANGES_REQUESTED' },
      ['changes_requested'],
    ],
    ['WR-3: reviewDecision が APPROVED', { reviewDecision: 'APPROVED' }, ['approved']],
    ['reviewDecision が REVIEW_REQUIRED', { reviewDecision: 'REVIEW_REQUIRED' }, []],
    [
      'WR-2: 判定が空で、最新のレビューに CHANGES_REQUESTED がある',
      {
        reviewDecision: null,
        latestOpinionatedReviews: {
          nodes: [{ state: 'APPROVED' }, { state: 'CHANGES_REQUESTED' }],
        },
      },
      ['changes_requested'],
    ],
    [
      'WR-3: 判定が空で、最新のレビューが APPROVED だけ',
      { reviewDecision: null, latestOpinionatedReviews: { nodes: [{ state: 'APPROVED' }] } },
      ['approved'],
    ],
    [
      '判定が空で、レビューが無い',
      { reviewDecision: null, latestOpinionatedReviews: { nodes: [] } },
      [],
    ],
  ])('%s（書き換えた応答）', (_name, change, expected) => {
    const ownOpen = ownOpenWith(change)
    const involves = searchInvolves().map((node) =>
      node.id === OWN_OPEN_APPROVED ? { ...node, assignees: { nodes: [] } } : node,
    )
    expect(itemOf(build({ involves, ownOpen }), OWN_OPEN_APPROVED).waitingReasons).toEqual(expected)
  })

  it.each([
    ['FAILURE', true],
    ['ERROR', true],
    ['SUCCESS', false],
    ['PENDING', false],
  ])('WR-4: 最新のコミットのチェックが %s → ci_failed %s（書き換えた応答）', (state, expected) => {
    const ownOpen = ownOpenWith({
      commits: { nodes: [{ commit: { statusCheckRollup: { state } } }] },
    })
    expect(itemOf(build({ ownOpen }), OWN_OPEN_APPROVED).waitingReasons.includes('ci_failed')).toBe(
      expected,
    )
  })

  it.each([
    ['チェックが無い', { nodes: [{ commit: { statusCheckRollup: null } }] }],
    ['コミットが無い', { nodes: [] }],
  ])('WR-4: %s → ci_failed にしない（書き換えた応答）', (_name, commits) => {
    const ownOpen = ownOpenWith({ commits })
    expect(itemOf(build({ ownOpen }), OWN_OPEN_APPROVED).waitingReasons).not.toContain('ci_failed')
  })

  it('検索 C に無い PR には、レビューと CI の理由を付けない', () => {
    expect(itemOf(build({ ownOpen: [] }), OWN_OPEN_APPROVED).waitingReasons).toEqual(['assigned'])
  })
})

describe('自分の承認（domain-model.md 4.5。CR-022）', () => {
  // 検索 D（graphql-search-d-reviewed-by.json）のうち、検索 A・B と重なるもの
  const OPEN_APPROVED = 'PR_PNzEsvGAW_CiRMG4JwN5XZ' // #102。frank の open の PR。最新の判断が APPROVED
  const OPEN_NO_OPINION = 'PR_lMg8BKshOexgUyThdbjWhc' // #159。ivan の open の PR。承認・修正依頼が無い
  const MERGED_APPROVED = 'PR_834b1hv6OdIL4Fo5Wiizsl' // #104。carol のマージ済みの PR。APPROVED
  const CLOSED_APPROVED = 'PR_KfumECJkDMf09LMW' // #160。judy のクローズした PR。APPROVED
  const ONLY_IN_D = 'PR_dBqW-Tn_HyNl8woVktLdQy' // 検索 D にだけある（A・B に無い）
  const REQUESTED = 'PR_8bfJkg1WUWPO0ohw61ED5J' // #121。検索 B にある（D に無い）

  /** 検索 D の1件の、最新の判断のレビューを書き換える（書き換えた応答） */
  function reviewedWith(id: string, states: string[]): GhSearchPullRequestViewerReview[] {
    const recorded = searchReviewedByViewer()
    const changed = { id, reviews: { nodes: states.map((state) => ({ state })) } }
    return recorded.some((node) => node.id === id)
      ? recorded.map((node) => (node.id === id ? changed : node))
      : [...recorded, changed]
  }

  it('AP-1: 検索 D で、利用者の最新の判断のレビューが APPROVED の open の PR → true', () => {
    expect(itemOf(build(), OPEN_APPROVED).approvedByViewer).toBe(true)
  })

  it('AP-1: 検索 D に入っていても、承認・修正依頼・取り消しが1つも無い → false', () => {
    expect(itemOf(build(), OPEN_NO_OPINION).approvedByViewer).toBe(false)
  })

  it('AP-1: 検索 D に入っていない PR → false', () => {
    expect(itemOf(build(), REQUESTED).approvedByViewer).toBe(false)
  })

  it.each([
    ['APPROVED', true],
    ['CHANGES_REQUESTED', false],
    ['DISMISSED', false],
  ])('AP-1: 最新の判断のレビューが %s → %s（書き換えた応答）', (state, expected) => {
    const reviewedByViewer = reviewedWith(OPEN_APPROVED, [state])
    expect(itemOf(build({ reviewedByViewer }), OPEN_APPROVED).approvedByViewer).toBe(expected)
  })

  it.each([
    ['マージ済み', MERGED_APPROVED],
    ['クローズ', CLOSED_APPROVED],
  ])('AP-0: %s の PR は、承認していても false', (_name, id) => {
    expect(itemOf(build(), id).approvedByViewer).toBe(false)
  })

  it('AP-0: 下書きの PR は、承認していれば true（書き換えた応答）', () => {
    const involves = searchInvolves().map((node) =>
      node.id === OPEN_APPROVED ? { ...node, isDraft: true } : node,
    )
    const item = itemOf(build({ involves }), OPEN_APPROVED)
    expect(item.state).toBe('draft')
    expect(item.approvedByViewer).toBe(true)
  })

  it('自分待ちの理由には数えない（承認した他人の PR に理由は付かない）', () => {
    const item = itemOf(build(), OPEN_APPROVED)
    expect(item.approvedByViewer).toBe(true)
    expect(item.waitingReasons).toEqual([])
  })

  it('承認した後にもう一度レビューを頼まれたら、review_pending と承認が両方付く（書き換えた応答）', () => {
    const item = itemOf(
      build({ reviewedByViewer: reviewedWith(REQUESTED, ['APPROVED']) }),
      REQUESTED,
    )
    expect(item.waitingReasons).toContain('review_pending')
    expect(item.approvedByViewer).toBe(true)
  })

  it('検索 D にだけある PR は行に足さない', () => {
    expect(build().map((item) => item.id)).not.toContain(ONLY_IN_D)
  })

  it('記録した応答では、承認が付くのは open の PR の6件', () => {
    const approved = build().filter((item) => item.approvedByViewer)
    expect(approved).toHaveLength(6)
    expect(approved.every((item) => item.state === 'open')).toBe(true)
  })
})
