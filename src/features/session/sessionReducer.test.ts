import { describe, expect, it } from 'vitest'
import { allCorrect } from '@/lib/levels'
import { normalizeSettings } from '@/lib/settings'
import {
  initialSession,
  sessionReducer,
  type SessionAction,
  type SessionState,
} from './sessionReducer'

describe('session', () => {
  const SETTINGS = normalizeSettings(allCorrect([2, 4]), undefined, 1)
  const RUN = { count: 2, memoSec: 60, recallSec: 240, autoSec: 0 }
  const OUTCOME = { passed: true, newBest: false }
  const start = (items: string[], at = 0): SessionAction => ({
    type: 'start',
    items,
    settings: SETTINGS,
    run: RUN,
    now: at,
  })
  const play = (...actions: SessionAction[]) =>
    actions.reduce<SessionState>(sessionReducer, initialSession)

  it('정해진 순서대로 단계를 밟고, 단계마다 걸린 시간을 잰다', () => {
    const s = play(
      start(['a', 'b'], 1000),
      { type: 'prepareDone', now: 5000 },
      { type: 'memorizeDone', now: 6200 },
      { type: 'setAnswer', answer: ['a', 'x'] },
      { type: 'recallDone', now: 9600, outcome: OUTCOME },
    )
    expect(s).toMatchObject({
      phase: 'result',
      memoMs: 1200,
      recallMs: 3400,
      answer: ['a', 'x'],
      outcome: OUTCOME,
      settings: SETTINGS,
    })
  })

  it('시작하면 준비 단계이고 답은 항목 수만큼 빈칸이다', () => {
    const s = play(start(['1', '2', '3']))
    expect(s.phase).toBe('prepare')
    expect(s.answer).toEqual(['', '', ''])
  })

  it('걸린 시간은 제한 시간을 넘겨 기록하지 않는다', () => {
    const s = play(
      start(['a']),
      { type: 'prepareDone', now: 0 },
      { type: 'memorizeDone', now: 61_500 },
    )
    expect(s.memoMs).toBe(60_000)
  })

  it('제한 시간이 없으면(0) 흐른 시간을 그대로 기록한다', () => {
    const open: SessionAction = {
      type: 'start',
      items: ['a'],
      settings: SETTINGS,
      run: { ...RUN, memoSec: 0 },
      now: 0,
    }
    expect(
      play(open, { type: 'prepareDone', now: 0 }, { type: 'memorizeDone', now: 500_000 }).memoMs,
    ).toBe(500_000)
  })

  it('순서에 맞지 않는 액션은 무시한다', () => {
    expect(play(start(['a']), { type: 'recallDone', now: 5, outcome: OUTCOME }).phase).toBe(
      'prepare',
    )
    expect(
      play(start(['a']), { type: 'prepareDone', now: 0 }, { type: 'setAnswer', answer: ['a'] })
        .answer,
    ).toEqual([''])
  })

  it('끝내기가 두 번 들어와도 처음 것만 반영한다', () => {
    const s = play(
      start(['a']),
      { type: 'prepareDone', now: 0 },
      { type: 'memorizeDone', now: 1000 },
      { type: 'memorizeDone', now: 9000 },
      { type: 'recallDone', now: 2000, outcome: OUTCOME },
      { type: 'recallDone', now: 8000, outcome: { passed: false, newBest: true } },
    )
    expect(s).toMatchObject({ memoMs: 1000, recallMs: 1000, outcome: OUTCOME })
  })

  it('길이가 다른 답은 받지 않는다', () => {
    const s = play(
      start(['a', 'b']),
      { type: 'prepareDone', now: 0 },
      { type: 'memorizeDone', now: 1 },
      { type: 'setAnswer', answer: ['a'] },
    )
    expect(s.answer).toEqual(['', ''])
  })

  it('다시 시작하면 앞 판의 결과가 남지 않는다', () => {
    const done = play(
      start(['a']),
      { type: 'prepareDone', now: 0 },
      { type: 'memorizeDone', now: 1 },
      { type: 'recallDone', now: 2, outcome: OUTCOME },
    )
    expect(sessionReducer(done, start(['b'], 10))).toMatchObject({
      phase: 'prepare',
      outcome: null,
      memoMs: 0,
      recallMs: 0,
      items: ['b'],
    })
  })
})
