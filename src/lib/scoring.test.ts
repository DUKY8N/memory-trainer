import { describe, expect, it } from 'vitest'
import { isBetter, scoreAnswer } from './scoring'

describe('scoring', () => {
  it('위치별로 정답·오답·빈칸을 가린다', () => {
    const s = scoreAnswer(['1', '2', '3', '4'], ['1', '9', '', '4'])
    expect(s.marks).toEqual(['correct', 'wrong', 'empty', 'correct'])
    expect(s.correct).toBe(2)
  })

  it('normalize를 정답과 입력 양쪽에 적용한다', () => {
    const s = scoreAnswer(['사과'], [' 사과  '], (x) => x.trim())
    expect(s.marks).toEqual(['correct'])
    expect(scoreAnswer(['사과'], ['   '], (x) => x.trim()).marks).toEqual(['empty'])
  })

  it('답이 모자라면 빈칸으로 친다', () => {
    expect(scoreAnswer(['a', 'b'], ['a']).marks).toEqual(['correct', 'empty'])
  })

  it('더 많이 맞히거나 같은 개수를 더 빨리 외우면 새 기록이다', () => {
    const prev = { correct: 10, total: 20, memoMs: 30_000, at: 0 }
    expect(isBetter({ ...prev, correct: 11 }, prev)).toBe(true)
    expect(isBetter({ ...prev, memoMs: 20_000 }, prev)).toBe(true)
    expect(isBetter({ ...prev, correct: 9, memoMs: 1 }, prev)).toBe(false)
    expect(isBetter(prev, prev)).toBe(false)
    expect(isBetter({ ...prev, correct: 0 }, undefined)).toBe(false)
    expect(isBetter(prev, undefined)).toBe(true)
  })
})
