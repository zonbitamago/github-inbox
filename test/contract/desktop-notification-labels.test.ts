import { describe, expect, it } from 'vitest'
import {
  EVENT_TYPE_LABELS,
  REVIEW_RESULT_LABELS,
} from '../../src/main/notify/desktop-notification-text'
import { en } from '../../src/renderer/i18n/en'
import { ja } from '../../src/renderer/i18n/ja'
import { EVENT_TYPES, LANGUAGES, REVIEW_RESULTS } from '../../src/shared/domain'

// デスクトップ通知（メイン）と画面の i18n は、種類・レビューの結果の言葉を別々に持つ（メインから画面は読めないため）。
// 片方だけ直してデスクトップ通知と一覧で言葉がずれないよう、同じであることを確かめる（⑮ IR-30）
const messages = { ja, en }

describe('デスクトップ通知と画面の言葉がそろっている', () => {
  it.each(LANGUAGES.flatMap((language) => EVENT_TYPES.map((type) => [language, type] as const)))(
    '%s: 種類 %s',
    (language, type) => {
      expect(EVENT_TYPE_LABELS[language][type]).toBe(messages[language][`eventType.${type}`])
    },
  )

  it.each(
    LANGUAGES.flatMap((language) => REVIEW_RESULTS.map((result) => [language, result] as const)),
  )('%s: レビューの結果 %s', (language, result) => {
    expect(REVIEW_RESULT_LABELS[language][result]).toBe(
      messages[language][`reviewResult.${result}`],
    )
  })
})
