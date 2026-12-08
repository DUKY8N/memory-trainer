import { useMemo } from 'react'
import { Button } from '@/components/Button'
import { Group } from '@/components/Group'
import { Panel, type Pair } from '@/components/Panel'
import { Screen } from '@/components/Screen'
import type { Discipline } from '@/features/disciplines/types'
import { STANDARD_TIME } from '@/lib/constants'
import type { Level } from '@/lib/levels'
import type { Score } from '@/lib/scoring'
import { cx } from '@/utils/cx'
import { formatMs } from '@/utils/formatTime'
import { ordinal } from '@/utils/ordinal'
import { BackdropSlot } from './BackdropSlot'
import { tileAspect, type BackdropMode } from './backdropStage'
import styles from './ResultScreen.module.css'
import { RunHeader } from './RunHeader'

export function ResultScreen({
  discipline: d,
  items,
  answer,
  score,
  memoMs,
  recallMs,
  label,
  pass,
  passed,
  newBest,
  next,
  onNext,
  onNew,
  onSetup,
}: {
  discipline: Discipline
  items: string[]
  answer: string[]
  score: Score
  memoMs: number
  recallMs: number
  label: string
  pass: number | null
  passed: boolean
  newBest: boolean
  next?: Level
  onNext?: () => void
  onNew: () => void
  onSetup: () => void
}) {
  const intro =
    pass === null
      ? undefined
      : passed
        ? next
          ? `통과했습니다. 다음 레벨에서는 같은 ${STANDARD_TIME.memoSec}초에 ${next.count}${d.unit}, 지금보다 ${next.count - score.total}${d.unit} 더 외웁니다.${
              next.pass < next.count ? ` ${next.pass}${d.unit} 이상 맞히면 통과입니다.` : ''
            }`
          : '통과했습니다.'
        : `${pass}${d.unit} 이상 맞히면 통과입니다.`
  const reveal = useMemo<BackdropMode>(
    () => ({ kind: 'result', marks: score.marks, passed }),
    [score.marks, passed],
  )
  const pairs: Pair[] = []
  if (pass !== null) pairs.push({ label: '판정', value: passed ? '통과' : '미달' })
  if (newBest) pairs.push({ label: '최고 기록', value: '새 기록', tone: 'record' })
  pairs.push(
    { label: '암기', value: formatMs(memoMs) },
    { label: '회상', value: formatMs(recallMs) },
  )
  if (next) pairs.push({ label: '다음 레벨', value: `${score.total} → ${next.count}${d.unit}` })

  const key = (id: string) => (d.KeyView ? <d.KeyView id={id} /> : id)

  return (
    <Screen
      name="result"
      header={<RunHeader step="결과" onHome={onSetup} />}
      title={`${d.name} 결과`}
      intro={intro}
    >
      <Panel wide kicker={label} title={`${score.correct} / ${score.total}${d.unit}`} pairs={pairs}>
        <Button size="large" onClick={onSetup}>
          처음으로
        </Button>
        {onNext && (
          <Button size="large" onClick={onNew}>
            다시하기
          </Button>
        )}
        <Button variant="primary" onClick={onNext ?? onNew} autoFocus>
          {onNext ? '다음 레벨' : '다시하기'}
        </Button>
      </Panel>

      <BackdropSlot count={items.length} aspect={tileAspect(d)} mode={reveal} variant="band" />

      <Group title="위치별 결과">
        <ol className={cx(styles.list, d.wideCells && styles.wide, styles[d.tile ?? 'text'])}>
          {items.map((item, i) => {
            const mark = score.marks[i]
            return (
              <li key={i} className={styles.cell} data-mark={mark}>
                <span className={styles.index}>{ordinal(i + 1)}</span>
                <span className={styles.expected}>{key(item)}</span>
                {mark === 'wrong' && (
                  <span className={styles.given}>
                    <span className="sr-only">내 답: </span>
                    {key(d.normalize ? d.normalize(answer[i]) : answer[i])}
                  </span>
                )}
                {mark === 'empty' && <span className={styles.given}>비움</span>}
              </li>
            )
          })}
        </ol>
      </Group>
    </Screen>
  )
}
