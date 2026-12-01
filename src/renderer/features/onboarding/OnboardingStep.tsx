// 使い始めの案内の1つの手順の枠（component-frontend.md 3.、design-system.md 6.。CR-019）。
// 何番目の手順か・見出し・中身を読みやすい幅で置き、戻ると進むのボタンを下の端に固定する（戻るは左、進むは右）。
// 進むボタンの文言（次へ・飛ばす・あとで）は手順が決める。見出しは、中身が自分で見出しを持つとき（サインイン）は省く。
// skip を渡すと、進むボタンの左に控えめな「飛ばす」を並べる（手順3。CR-020）。
import type { ReactNode } from 'react'
import { fillMessage, useT } from '../../i18n'
import { Button } from '../../ui/Button'
import styles from './OnboardingStep.module.css'

export interface StepForward {
  label: string
  onClick: () => void
  primary?: boolean
}

/** 進むボタンの左に並べる、控えめなボタン（CR-020） */
export interface StepSkip {
  label: string
  onClick: () => void
}

export function OnboardingStep({
  position,
  title,
  children,
  onBack,
  forward,
  skip,
}: {
  position: { current: number; total: number }
  title?: string
  children: ReactNode
  /** 無ければ戻るボタンを出さない */
  onBack?: (() => void) | undefined
  /** 無ければ進むボタンを出さない */
  forward?: StepForward | undefined
  /** 無ければ控えめなボタンを出さない */
  skip?: StepSkip | undefined
}) {
  const t = useT()
  return (
    <section className={styles.step}>
      <div className={styles.scroll}>
        <div className={styles.content}>
          <p className={styles.position}>{fillMessage(t('onboarding.step'), position)}</p>
          {title === undefined ? null : <h2 className={styles.title}>{title}</h2>}
          <div className={styles.body}>{children}</div>
        </div>
      </div>
      {onBack === undefined && forward === undefined ? null : (
        <div className={styles.nav}>
          {onBack === undefined ? null : (
            <Button variant="ghost" icon="back" onClick={onBack}>
              {t('onboarding.back')}
            </Button>
          )}
          {forward === undefined ? null : (
            <span className={styles.forward}>
              {skip === undefined ? null : (
                <Button variant="quiet" onClick={skip.onClick}>
                  {skip.label}
                </Button>
              )}
              <Button
                variant={forward.primary === true ? 'primary' : 'secondary'}
                onClick={forward.onClick}
              >
                {forward.label}
              </Button>
            </span>
          )}
        </div>
      )}
    </section>
  )
}
