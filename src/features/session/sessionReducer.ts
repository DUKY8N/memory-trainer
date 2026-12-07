import type { Outcome } from '@/lib/progress'
import type { Run, Settings } from '@/lib/settings'

export type Phase = 'setup' | 'prepare' | 'memorize' | 'recall' | 'result'

export interface SessionState {
  phase: Phase
  items: string[]
  answer: string[]
  settings: Settings
  run: Run
  startedAt: number
  memoMs: number
  recallMs: number
  outcome: Outcome | null
}

export type SessionAction =
  | { type: 'start'; items: string[]; settings: Settings; run: Run; now: number }
  | { type: 'prepareDone'; now: number }
  | { type: 'memorizeDone'; now: number }
  | { type: 'setAnswer'; answer: string[] }
  | { type: 'recallDone'; now: number; outcome: Outcome }
  | { type: 'reset' }

export const initialSession: SessionState = {
  phase: 'setup',
  items: [],
  answer: [],
  settings: { mode: 'level', level: 1, custom: { count: 0, memoSec: 0, recallSec: 0, autoSec: 0 } },
  run: { count: 0, memoSec: 0, recallSec: 0, autoSec: 0 },
  startedAt: 0,
  memoMs: 0,
  recallMs: 0,
  outcome: null,
}

function elapsed(state: SessionState, now: number, limitSec: number): number {
  const ms = Math.max(0, now - state.startedAt)
  return limitSec > 0 ? Math.min(ms, limitSec * 1000) : ms
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case 'start':
      return {
        ...initialSession,
        phase: 'prepare',
        items: action.items,
        answer: action.items.map(() => ''),
        settings: action.settings,
        run: action.run,
        startedAt: action.now,
      }
    case 'prepareDone':
      return state.phase === 'prepare'
        ? { ...state, phase: 'memorize', startedAt: action.now }
        : state
    case 'memorizeDone':
      return state.phase === 'memorize'
        ? {
            ...state,
            phase: 'recall',
            memoMs: elapsed(state, action.now, state.run.memoSec),
            startedAt: action.now,
          }
        : state
    case 'setAnswer':
      return state.phase === 'recall' && action.answer.length === state.items.length
        ? { ...state, answer: action.answer }
        : state
    case 'recallDone':
      return state.phase === 'recall'
        ? {
            ...state,
            phase: 'result',
            recallMs: elapsed(state, action.now, state.run.recallSec),
            outcome: action.outcome,
          }
        : state
    case 'reset':
      return initialSession
  }
}
