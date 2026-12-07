import { describe, expect, it } from 'vitest'
import { allCorrect } from './levels'
import { normalizeSettings, toRun } from './settings'

const NUMBERS = allCorrect([8, 12, 18, 24, 30, 40, 50, 60, 70, 80])
const CARDS = allCorrect([4, 8, 12, 16, 21, 26, 32, 38, 44, 52])
const IMAGES = allCorrect([6, 8, 10, 12, 14, 16, 18, 22, 26, 30])
const WORDS = allCorrect([6, 10, 14, 18, 22, 26, 30, 35, 42, 50])

describe('settings', () => {
  it('저장된 값이 없으면 넘겨받은 레벨과 표준 시간으로 시작한다', () => {
    const s = normalizeSettings(NUMBERS, undefined, 3)
    expect(s).toEqual({
      mode: 'level',
      level: 3,
      custom: { count: 8, memoSec: 60, recallSec: 240, autoSec: 0 },
    })
  })

  it('어느 레벨이든 고를 수 있고, 범위를 벗어난 값은 범위 안으로 맞춘다', () => {
    const s = normalizeSettings(CARDS, {
      mode: 'custom',
      level: 9,
      custom: { count: 999, memoSec: 0, recallSec: 99999, autoSec: -5 },
    })
    expect(s.level).toBe(9)
    expect(normalizeSettings(CARDS, { level: 99 }).level).toBe(10)
    expect(normalizeSettings(CARDS, undefined, 99).level).toBe(10)
    expect(s.custom).toEqual({ count: 52, memoSec: 1, recallSec: 3600, autoSec: 0 })
  })

  it('엉뚱한 값이 저장돼 있어도 기본값으로 돌아온다', () => {
    expect(normalizeSettings(IMAGES, 'oops', 1).mode).toBe('level')
    expect(normalizeSettings(IMAGES, { custom: { count: 'many' } }, 1).custom.count).toBe(6)
  })

  it('레벨 모드는 개수만 레벨에서 오고, 커스텀 모드는 입력한 값을 그대로 쓴다', () => {
    const base = normalizeSettings(WORDS, undefined, 1)
    expect(toRun(WORDS, { ...base, level: 2 })).toEqual({
      count: 10,
      memoSec: 60,
      recallSec: 240,
      autoSec: 0,
    })
    const custom = { count: 7, memoSec: 20, recallSec: 40, autoSec: 5 }
    expect(toRun(WORDS, { ...base, mode: 'custom', custom })).toEqual(custom)
  })
})
