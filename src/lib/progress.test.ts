import { describe, expect, it } from 'vitest'
import { allCorrect } from './levels'
import { cleared, restore as restoreWith, settle } from './progress'
import { normalizeSettings } from './settings'

const NUMBERS = allCorrect([8, 12, 18, 24, 30, 40, 50, 60, 70, 80])
const CARDS = allCorrect([4, 8, 12, 16, 21, 26, 32, 38, 44, 52])
const CATALOG = [
  { id: 'numbers', levels: NUMBERS },
  { id: 'words', levels: NUMBERS },
  { id: 'images', levels: NUMBERS },
  { id: 'cards', levels: CARDS },
]
const restore = (raw: unknown) => restoreWith(raw, CATALOG)

describe('progress: 저장된 값 읽기', () => {
  it('아무것도 없으면 목록의 종목 모두 레벨 1에서 시작한다', () => {
    const p = restore(null)
    expect(p.version).toBe(2)
    expect(Object.keys(p.disciplines).sort()).toEqual(['cards', 'images', 'numbers', 'words'])
    expect(p.disciplines.cards).toEqual({
      bests: {},
      settings: normalizeSettings(CARDS, undefined, 1),
    })
  })

  it('지금 버전의 데이터는 그대로 읽고, 깨진 부분만 기본값으로 바꾼다', () => {
    const good = restore({
      version: 2,
      last: 'cards',
      theme: 'dark',
      disciplines: {
        cards: { unlocked: 4, bests: { 2: { correct: 8, total: 8, memoMs: 30_000, at: 5 } } },
      },
    })
    expect(good.disciplines.cards).toEqual({
      bests: { 2: { correct: 8, total: 8, memoMs: 30_000, at: 5 } },
      settings: normalizeSettings(CARDS, undefined, 1),
    })
    expect(restore(JSON.parse(JSON.stringify(good)))).toEqual(good)
    const broken = restore({
      version: 2,
      last: 'chess',
      disciplines: { cards: { unlocked: 99, bests: { 3: 'x', 77: {} } }, words: 5 },
    })
    expect(broken.last).toBeUndefined()
    expect(broken.disciplines.cards.bests).toEqual({})
    expect(broken.disciplines.words).toEqual(restore(null).disciplines.words)
  })

  it('알 수 없는 버전이나 형식은 빈 상태로 시작한다', () => {
    const empty = restore(null)
    expect(restore({ version: 1, levels: { cards: 5 } })).toEqual(empty)
    expect(restore({ version: 7, disciplines: { cards: { settings: { level: 5 } } } })).toEqual(
      empty,
    )
    expect(restore('garbage')).toEqual(empty)
  })

  it('고른 레벨이 저장돼 있지 않으면 아직 통과하지 않은 가장 낮은 레벨에서 시작한다', () => {
    const at = (correct: number) => ({ correct, total: 8, memoMs: 1, at: 1 })
    const level = (bests: Record<number, unknown>) =>
      restore({ version: 2, disciplines: { cards: { bests } } }).disciplines.cards.settings.level
    expect(level({ 1: at(4), 2: at(8) })).toBe(3)
    expect(level({ 1: at(3), 2: at(8) })).toBe(1)
    expect(level({ 2: at(8) })).toBe(1)
  })

  it('어느 레벨이든 저장된 대로 고른다', () => {
    const p = restore({ version: 2, disciplines: { cards: { settings: { level: 7 } } } })
    expect(p.disciplines.cards.settings.level).toBe(7)
  })
})

describe('progress: 통과 표시', () => {
  const at = (correct: number) => ({ correct, total: 8, memoMs: 1, at: 1 })

  it('최고 기록이 통과 기준을 넘긴 레벨만 통과로 본다', () => {
    const bests = { 1: at(8), 2: at(11), 10: at(80) }
    expect(cleared(NUMBERS, bests, 1)).toBe(true)
    expect(cleared(NUMBERS, bests, 2)).toBe(false)
    expect(cleared(NUMBERS, bests, 3)).toBe(false)
    expect(cleared(NUMBERS, bests, 10)).toBe(true)
  })
})

describe('progress: 한 판이 끝난 뒤', () => {
  const fresh = () => restore(null).disciplines.numbers
  const result = (correct: number, memoMs = 30_000) => ({ correct, total: 8, memoMs, at: 1 })

  it('통과하면 설정의 레벨이 다음으로 올라간다', () => {
    const rec = fresh()
    const { record, outcome } = settle(NUMBERS, rec, rec.settings, result(8))
    expect(outcome).toEqual({ passed: true, newBest: true })
    expect(record).toMatchObject({ settings: { level: 2 }, bests: { 1: result(8) } })
    expect(cleared(NUMBERS, record.bests, 1)).toBe(true)
  })

  it('미달이면 레벨은 그대로이고 최고 기록만 남는다', () => {
    const rec = fresh()
    const { record, outcome } = settle(NUMBERS, rec, rec.settings, result(7))
    expect(outcome).toEqual({ passed: false, newBest: true })
    expect(record).toMatchObject({ settings: { level: 1 }, bests: { 1: result(7) } })
    expect(cleared(NUMBERS, record.bests, 1)).toBe(false)
  })

  it('한 개도 못 맞힌 판은 최고 기록으로 치지 않는다', () => {
    const rec = fresh()
    expect(settle(NUMBERS, rec, rec.settings, result(0))).toEqual({
      record: rec,
      outcome: { passed: false, newBest: false },
    })
  })

  it('같은 결과를 두 번 반영해도 한 번 반영한 것과 같다', () => {
    const rec = fresh()
    const once = settle(NUMBERS, rec, rec.settings, result(8)).record
    expect(settle(NUMBERS, once, rec.settings, result(8)).record).toEqual(once)
  })

  it('고른 레벨이 아닌 레벨을 통과해도 고른 레벨은 바뀌지 않는다', () => {
    const rec = { ...fresh(), settings: { ...fresh().settings, level: 5 } }
    const { record } = settle(NUMBERS, rec, { ...rec.settings, level: 1 }, result(8))
    expect(record.settings.level).toBe(5)
  })

  it('더 못한 결과는 최고 기록을 바꾸지 않는다', () => {
    const rec = { ...fresh(), bests: { 1: result(8, 20_000) } }
    expect(settle(NUMBERS, rec, rec.settings, result(8, 25_000)).outcome.newBest).toBe(false)
    expect(settle(NUMBERS, rec, rec.settings, result(8, 15_000)).outcome.newBest).toBe(true)
  })

  it('최고 레벨도 통과할 수 있고 고른 레벨은 그대로다', () => {
    const top = { ...fresh(), settings: { ...fresh().settings, level: 10 } }
    const { record, outcome } = settle(NUMBERS, top, top.settings, {
      correct: 80,
      total: 80,
      memoMs: 1,
      at: 1,
    })
    expect(outcome.passed).toBe(true)
    expect(record.settings.level).toBe(10)
    expect(cleared(NUMBERS, record.bests, 10)).toBe(true)
  })

  it('커스텀 모드로 치른 판은 아무것도 바꾸지 않는다', () => {
    const rec = fresh()
    const played = { ...rec.settings, mode: 'custom' as const }
    expect(settle(NUMBERS, rec, played, result(8))).toEqual({
      record: rec,
      outcome: { passed: false, newBest: false },
    })
  })
})
