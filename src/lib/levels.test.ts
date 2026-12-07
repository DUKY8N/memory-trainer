import { describe, expect, it } from 'vitest'
import { allCorrect, levelOf, passes } from './levels'

const ALL = allCorrect([4, 8, 12])
const PARTIAL = [
  { count: 6, pass: 4 },
  { count: 10, pass: 7 },
  { count: 14, pass: 10 },
]

describe('levels', () => {
  it('allCorrect는 모든 레벨을 전부 맞혀야 통과하는 표를 만든다', () => {
    expect(ALL).toEqual([
      { count: 4, pass: 4 },
      { count: 8, pass: 8 },
      { count: 12, pass: 12 },
    ])
  })

  it('기준 개수 이상 맞히면 통과한다', () => {
    expect(passes(levelOf(ALL, 1), 4)).toBe(true)
    expect(passes(levelOf(ALL, 1), 3)).toBe(false)
    expect(passes(levelOf(PARTIAL, 2), 7)).toBe(true)
    expect(passes(levelOf(PARTIAL, 2), 6)).toBe(false)
  })

  it('마지막 레벨도 통과할 수 있고, 범위를 벗어난 레벨은 끝 레벨로 본다', () => {
    expect(passes(levelOf(ALL, 3), 12)).toBe(true)
    expect(passes(levelOf(ALL, 3), 11)).toBe(false)
    expect(levelOf(ALL, 99).count).toBe(12)
    expect(levelOf(ALL, 0).count).toBe(4)
  })
})
