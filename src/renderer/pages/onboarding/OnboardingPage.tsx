// 使い始めの案内（component-frontend.md 3.、F-36、AC-29・41）。手順1（Mac でアプリケーションフォルダの外のときだけ）・
// 2（サインイン）・3（GitHub の通知設定）・4（試しのデスクトップ通知）・5（終わり）を1つずつ出す。
// 手順2〜4は戻れる。手順3・4は飛ばせる（設定の「案内をもう一度」で戻れる）。手順3は「次へ」と控えめな「飛ばす」を並べ、
// 「次へ」を押したら済んだにする（CR-020・D-040）。手順4の進むボタンは1つで、表示されたと分かったら「次へ」、
// 分かる前は「飛ばす」（手順1は「あとで」）（⑭ S6b。AI案）。
// again は設定から開き直したとき。サインインしているので手順2を出さず、終えたら onFinished でメインの画面に戻る（2026-11-27 技術者が決めた）。
// signInOnly は、認証し直す画面（auth.status = 'signing_in'）で、手順2だけを出す（component-frontend.md 1.）。
// 手順の部品は features/onboarding、デスクトップ通知まわりの部品は features/status にあり、ここで組む（Feature どうしは読まない）。
// 形は、左に手順の一覧、右に今の手順（CR-019・D-039）。手順が1つの signInOnly は真ん中のカード。
import { useId, useState } from 'react'
import { PatPanel } from '../../features/auth/PatPanel'
import { FinishStep } from '../../features/onboarding/FinishStep'
import { GitHubSettingsStep } from '../../features/onboarding/GitHubSettingsStep'
import { OnboardingStep, type StepForward } from '../../features/onboarding/OnboardingStep'
import { SignedInAs } from '../../features/onboarding/SignedInAs'
import { onboardingSteps, stepStates, type OnboardingStepId } from '../../features/onboarding/steps'
import { DesktopNotificationCheck } from '../../features/status/DesktopNotificationCheck'
import { MoveToApplicationsFolderButton } from '../../features/status/MoveToApplicationsFolderButton'
import type { MessageKey } from '../../i18n'
import { useT } from '../../i18n'
import { useMainSnapshot } from '../../main-store/use-main-store'
import { Card } from '../../ui/Card'
import { Icon } from '../../ui/Icon'
import { StepList } from '../../ui/StepList'
import { TitleBar } from '../../ui/TitleBar'
import { WindowDragArea } from '../../ui/WindowDragArea'
import styles from './OnboardingPage.module.css'

/** 戻れる手順（component-frontend.md 3.） */
const CAN_GO_BACK: ReadonlySet<OnboardingStepId> = new Set([
  'sign_in',
  'github_settings',
  'desktop_notification',
])

/** 左の一覧での手順の短い名前 */
function stepLabel(step: OnboardingStepId): MessageKey {
  switch (step) {
    case 'applications_folder':
      return 'onboarding.stepList.applicationsFolder'
    case 'sign_in':
      return 'onboarding.stepList.signIn'
    case 'github_settings':
      return 'onboarding.stepList.githubSettings'
    case 'desktop_notification':
      return 'onboarding.stepList.desktopNotification'
    case 'finish':
      return 'onboarding.stepList.finish'
  }
}

export function OnboardingPage({
  signInOnly = false,
  again = false,
  onFinished,
}: {
  signInOnly?: boolean
  again?: boolean
  onFinished?: () => void
}) {
  const t = useT()
  const titleId = useId()
  const appState = useMainSnapshot().appState
  const [index, setIndex] = useState(0)
  // 手順3を済ませたか（GitHub の通知設定を開いたか、「次へ」を押した。CR-020）
  const [githubSettingsDone, setGithubSettingsDone] = useState(false)
  const [desktopNotificationConfirmed, setDesktopNotificationConfirmed] = useState(false)

  if (signInOnly) {
    return (
      <div className={styles.single}>
        <TitleBar macOnly />
        <main className={styles.cardMain}>
          <Card>
            <PatPanel title="auth.signIn.again" />
          </Card>
        </main>
      </div>
    )
  }
  if (appState === null) return null

  const { auth, appInfo } = appState
  const steps = onboardingSteps({
    platform: appInfo.platform,
    inApplicationsFolder: appInfo.inApplicationsFolder,
    again,
  })
  const current = Math.min(index, steps.length - 1)
  const step = steps[current] ?? 'finish'
  const next = () => setIndex(current + 1)
  const position = { current: current + 1, total: steps.length }
  const onBack = current > 0 && CAN_GO_BACK.has(step) ? () => setIndex(current - 1) : undefined
  const signedIn = auth.status === 'signed_in'
  const completed = new Set<OnboardingStepId>()
  if (signedIn) completed.add('sign_in')
  if (githubSettingsDone) completed.add('github_settings')
  if (desktopNotificationConfirmed) completed.add('desktop_notification')
  const states = stepStates(steps, current, completed)

  const forwardFor = (done: boolean): StepForward =>
    done
      ? { label: t('onboarding.next'), onClick: next, primary: true }
      : { label: t('onboarding.skip'), onClick: next }

  const body = () => {
    switch (step) {
      case 'applications_folder':
        return (
          <OnboardingStep
            position={position}
            title={t('onboarding.applicationsFolder.title')}
            forward={{ label: t('onboarding.later'), onClick: next }}
          >
            <p>{t('onboarding.applicationsFolder.body')}</p>
            <div className={styles.row}>
              <MoveToApplicationsFolderButton variant="primary" />
            </div>
            <p className={styles.note}>{t('onboarding.applicationsFolder.laterNote')}</p>
          </OnboardingStep>
        )
      case 'sign_in':
        // サインインしたら次の手順へ。戻ってきたときは、サインインしているアカウントを出す（サインアウトは設定から）
        return signedIn ? (
          <OnboardingStep
            position={position}
            title={t('onboarding.signIn.title')}
            onBack={onBack}
            forward={{ label: t('onboarding.next'), onClick: next, primary: true }}
          >
            <SignedInAs login={auth.login} />
          </OnboardingStep>
        ) : (
          <OnboardingStep position={position} onBack={onBack}>
            <PatPanel title="auth.signIn.title" onSignedIn={next} />
          </OnboardingStep>
        )
      case 'github_settings':
        return (
          <OnboardingStep
            position={position}
            title={t('onboarding.githubSettings.title')}
            onBack={onBack}
            forward={{
              label: t('onboarding.next'),
              onClick: () => {
                setGithubSettingsDone(true)
                next()
              },
              primary: true,
            }}
            skip={{ label: t('onboarding.skip'), onClick: next }}
          >
            <GitHubSettingsStep onOpened={() => setGithubSettingsDone(true)} />
          </OnboardingStep>
        )
      case 'desktop_notification':
        return (
          <OnboardingStep
            position={position}
            title={t('onboarding.desktopNotification.title')}
            onBack={onBack}
            forward={forwardFor(desktopNotificationConfirmed)}
          >
            <p>{t('onboarding.desktopNotification.intro')}</p>
            <DesktopNotificationCheck
              platform={appInfo.platform}
              inApplicationsFolder={appInfo.inApplicationsFolder}
              onConfirmed={() => setDesktopNotificationConfirmed(true)}
            />
          </OnboardingStep>
        )
      case 'finish':
        return (
          <OnboardingStep position={position} title={t('onboarding.finish.title')}>
            <FinishStep
              login={auth.login}
              loginItemEnabled={appState.loginItem.enabled}
              onCompleted={again ? onFinished : undefined}
            />
          </OnboardingStep>
        )
    }
  }

  return (
    <div className={styles.layout}>
      <nav className={styles.rail} aria-labelledby={titleId}>
        {/* Mac はタイトルバーを隠しているため、上端を掴んで窓を動かせるようにする（信号のボタンはここに乗る。CR-018・CR-019） */}
        <WindowDragArea />
        <div className={styles.brand}>
          <span className={styles.mark}>
            <Icon name="app" />
          </span>
          <div>
            <p className={styles.appName}>{t('app.name')}</p>
            <h1 id={titleId} className={styles.title}>
              {t('onboarding.title')}
            </h1>
          </div>
        </div>
        <StepList
          items={steps.map((id, i) => ({
            key: id,
            label: t(stepLabel(id)),
            state: states[i] ?? 'upcoming',
          }))}
          stateLabels={{
            done: t('onboarding.stepList.done'),
            skipped: t('onboarding.stepList.skipped'),
          }}
        />
      </nav>
      <main className={styles.main}>
        <WindowDragArea />
        {body()}
      </main>
    </div>
  )
}
