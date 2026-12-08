import { useMemo, type ReactNode } from 'react'
import { Button } from '@/components/Button'
import { Panel } from '@/components/Panel'
import { Screen } from '@/components/Screen'
import type { Discipline } from '@/features/disciplines/types'
import { useElapsed } from '@/hooks/useElapsed'
import { formatClock } from '@/utils/formatTime'
import { BackdropSlot } from './BackdropSlot'
import { tileAspect, type BackdropMode } from './backdropStage'
import { Clock } from './Clock'
import { RunHeader, type Step } from './RunHeader'
import styles from './RunScreen.module.css'

export function RunScreen({
  discipline: d,
  step,
  startedAt,
  limitSec,
  holdSec = 0,
  onQuit,
  onDone,
  children,
}: {
  discipline: Discipline
  step: '준비' | Exclude<Step, '결과'>
  startedAt: number
  limitSec: number
  holdSec?: number
  onQuit: () => void
  onDone: () => void
  children: ReactNode
}) {
  const limited = limitSec > 0
  const elapsedMs = useElapsed(startedAt, limited ? limitSec + holdSec : 0, onDone)
  const remainingMs = limitSec * 1000 - elapsedMs
  const preparing = step === '준비'
  const countdown = useMemo<BackdropMode>(() => ({ kind: 'countdown', startedAt }), [startedAt])
  const text = {
    준비: {
      title: d.name,
      intro: '준비 시간이 끝나면 암기가 시작됩니다.',
      kicker: '암기 시작까지',
      action: '건너뛰기',
    },
    암기: {
      title: `${d.name} 암기`,
      intro: `${d.nounObj} 하나씩 넘겨 보며 순서대로 외웁니다.`,
      kicker: '남은 시간',
      action: '다 외웠어요',
    },
    회상: {
      title: `${d.name} 회상`,
      intro: '외운 순서대로 채웁니다.\n모르는 칸은 비워 둡니다.',
      kicker: '남은 시간',
      action: '채점하기',
    },
  }[step]

  return (
    <Screen
      name={preparing ? 'prepare' : 'run'}
      header={<RunHeader step={preparing ? undefined : step} onHome={onQuit} onQuit={onQuit} />}
      title={text.title}
      intro={text.intro}
      aside={
        <Panel
          kicker={limited ? text.kicker : '흐른 시간'}
          titleAs="div"
          title={
            <Clock
              text={limited ? formatClock(remainingMs) : formatClock(elapsedMs - 999)}
              urgent={!preparing && limited && remainingMs <= 10_000}
            />
          }
        >
          <Button key={step} variant="primary" onClick={onDone} autoFocus={preparing}>
            {text.action}
          </Button>
        </Panel>
      }
    >
      {/* 이 div를 조건부로 빼면 준비 → 암기에서 본문이 새로 만들어져, 미리 그려 둔 3D 덱이 사라진다 */}
      <div className={styles.body}>
        <div className={preparing ? styles.hidden : undefined}>{children}</div>
        {preparing && (
          <BackdropSlot
            count={limitSec}
            aspect={tileAspect(d)}
            cols={5}
            mode={countdown}
            variant="cover"
          />
        )}
      </div>
    </Screen>
  )
}
