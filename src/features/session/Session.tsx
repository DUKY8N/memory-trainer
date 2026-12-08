import { useMemo, useReducer, type ReactNode } from 'react'
import { amount } from '@/features/disciplines/amount'
import type { Discipline } from '@/features/disciplines/types'
import { PREP_HOLD_SEC, PREP_SEC } from '@/lib/constants'
import { MAX_LEVEL, levelOf } from '@/lib/levels'
import { settle } from '@/lib/progress'
import { scoreAnswer } from '@/lib/scoring'
import { toRun, type Settings } from '@/lib/settings'
import { updateRecord, useProgress } from '@/store/progress'
import { createRng, randomSeed } from '@/utils/rng'
import { ResultScreen } from './ResultScreen'
import { RunScreen } from './RunScreen'
import { initialSession, sessionReducer } from './sessionReducer'
import { SetupScreen } from './SetupScreen'

const now = () => performance.now()

export function Session({ discipline: d, header }: { discipline: Discipline; header: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, initialSession)
  const record = useProgress((p) => p.disciplines[d.id])
  const score = useMemo(
    () => scoreAnswer(state.items, state.answer, d.normalize),
    [state.items, state.answer, d],
  )
  const played = state.settings

  const start = (settings: Settings) => {
    const run = toRun(d.levels, settings)
    const items = d.generate(run.count, createRng(randomSeed()))
    d.preload?.(items)
    dispatch({ type: 'start', items, settings, run, now: now() })
  }

  const finishMemorize = () => dispatch({ type: 'memorizeDone', now: now() })

  const finishRecall = () => {
    const result = {
      correct: score.correct,
      total: score.total,
      memoMs: state.memoMs,
      at: Date.now(),
    }
    const settled = settle(d.levels, record, played, result)
    updateRecord(d.id, () => settled.record)
    dispatch({ type: 'recallDone', now: now(), outcome: settled.outcome })
  }

  const quit = () => dispatch({ type: 'reset' })

  switch (state.phase) {
    case 'setup':
      return <SetupScreen discipline={d} header={header} onStart={start} />

    case 'prepare':
    case 'memorize': {
      const preparing = state.phase === 'prepare'
      return (
        <RunScreen
          key="memorize"
          discipline={d}
          step={preparing ? '준비' : '암기'}
          startedAt={state.startedAt}
          limitSec={preparing ? PREP_SEC : state.run.memoSec}
          holdSec={preparing ? PREP_HOLD_SEC : 0}
          onQuit={quit}
          onDone={preparing ? () => dispatch({ type: 'prepareDone', now: now() }) : finishMemorize}
        >
          <d.Memorize
            items={state.items}
            active={!preparing}
            autoSec={state.run.autoSec}
            onDone={finishMemorize}
          />
        </RunScreen>
      )
    }

    case 'recall':
      return (
        <RunScreen
          key="recall"
          discipline={d}
          step="회상"
          startedAt={state.startedAt}
          limitSec={state.run.recallSec}
          onQuit={quit}
          onDone={finishRecall}
        >
          <d.Recall
            items={state.items}
            answer={state.answer}
            setAnswer={(answer) => dispatch({ type: 'setAnswer', answer })}
          />
        </RunScreen>
      )

    case 'result': {
      const level = played.mode === 'level'
      const passed = state.outcome?.passed ?? false
      const hasNext = passed && played.level < MAX_LEVEL
      return (
        <ResultScreen
          discipline={d}
          items={state.items}
          answer={state.answer}
          score={score}
          memoMs={state.memoMs}
          recallMs={state.recallMs}
          label={`${level ? `레벨 ${played.level}` : '커스텀'} · ${amount(d, state.run.count)}`}
          pass={level ? levelOf(d.levels, played.level).pass : null}
          passed={passed}
          newBest={state.outcome?.newBest ?? false}
          next={hasNext ? levelOf(d.levels, played.level + 1) : undefined}
          onNext={hasNext ? () => start({ ...played, level: played.level + 1 }) : undefined}
          onNew={() => start(played)}
          onSetup={quit}
        />
      )
    }
  }
}
