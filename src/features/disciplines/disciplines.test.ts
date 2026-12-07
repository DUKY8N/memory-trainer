import { describe, expect, it } from 'vitest'
import { MAX_LEVEL, levelOf } from '@/lib/levels'
import { createRng, sampleDistinct } from '@/utils/rng'
import { DISCIPLINES } from '.'
import { CARD_H, CARD_W, DECK, cardFront } from './cards/deck'
import photoData from './images/photos.json'
import { WORDS_KO } from './words/words.ko'

describe('데이터', () => {
  it('덱은 서로 다른 52장이다', () => {
    expect(new Set(DECK).size).toBe(52)
  })

  it('단어와 이미지는 가장 큰 설정보다 충분히 많다', () => {
    expect(WORDS_KO.length).toBeGreaterThanOrEqual(400)
    expect(new Set(WORDS_KO).size).toBe(WORDS_KO.length)
    const photos = photoData as { id: string; topic: string }[]
    const ids = photos.map((p) => p.id)
    expect(ids.length).toBeGreaterThanOrEqual(150)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(photos.map((p) => p.topic)).size).toBeGreaterThanOrEqual(30)
  })
})

describe('레벨 표', () => {
  it('종목마다 10단계이고 개수가 계속 늘어난다', () => {
    for (const { levels } of DISCIPLINES) {
      expect(levels).toHaveLength(MAX_LEVEL)
      levels.forEach((l, i) => {
        if (i > 0) expect(l.count).toBeGreaterThan(levels[i - 1].count)
        if (i < 9) expect(l.pass).toBeGreaterThan(0)
        if (l.pass !== null) expect(l.pass).toBeLessThanOrEqual(l.count)
      })
      expect(levels[9].pass).toBeNull()
    }
  })
})

describe('문제 생성', () => {
  it('종목마다 레벨 표가 있고, 가장 높은 레벨의 개수만큼 문자열을 낸다', () => {
    for (const d of DISCIPLINES) {
      const count = levelOf(d.levels, MAX_LEVEL).count
      const items = d.generate(count, createRng(1))
      expect(items).toHaveLength(count)
      expect(items.every((item) => typeof item === 'string' && item !== '')).toBe(true)
      if (d.id !== 'numbers') expect(new Set(items).size).toBe(count)
    }
  })

  it('가장 높은 레벨도 준비된 데이터로 낼 수 있다', () => {
    const top = (id: string) =>
      levelOf(DISCIPLINES.find((d) => d.id === id)!.levels, MAX_LEVEL).count
    expect(top('cards')).toBe(DECK.length)
    expect(top('words')).toBeLessThanOrEqual(WORDS_KO.length)
    expect(top('images')).toBeLessThanOrEqual((photoData as unknown[]).length)
  })

  it('실제 사진으로 30장을 뽑아도 주제가 겹치지 않는다', () => {
    const photos = photoData as { id: string; topic: string }[]
    for (let seed = 0; seed < 10; seed++) {
      const out = sampleDistinct(photos, 30, createRng(seed), (p) => p.topic)
      expect(new Set(out.map((p) => p.topic)).size).toBe(30)
    }
  })
})

describe('카드 앞면', () => {
  const suits = (id: string) => cardFront(id).glyphs.filter((g) => g.kind === 'suit').length
  const ranks = (id: string) => cardFront(id).glyphs.filter((g) => g.kind === 'rank').length

  it('숫자 카드는 귀퉁이 둘과 숫자만큼의 무늬를 그린다', () => {
    for (let n = 2; n <= 10; n++) {
      expect(suits(`${n}H`)).toBe(n + 2)
      expect(ranks(`${n}H`)).toBe(2)
    }
  })

  it('에이스는 가운데 큰 무늬 하나, 그림 카드는 옅은 면 위에 글자와 무늬', () => {
    expect(suits('AS')).toBe(3)
    expect(cardFront('AS').shade).toBeNull()
    for (const id of ['JC', 'QD', 'KS']) {
      expect(ranks(id)).toBe(3)
      expect(cardFront(id).shade).not.toBeNull()
    }
  })

  it('모든 카드에서 그릴 것이 카드 안에 있고, 위아래가 대칭이다', () => {
    for (const id of DECK) {
      const { glyphs } = cardFront(id)
      for (const g of glyphs) {
        expect(g.x).toBeGreaterThan(0)
        expect(g.x).toBeLessThan(CARD_W)
        expect(g.y).toBeGreaterThan(0)
        expect(g.y).toBeLessThan(CARD_H)
      }
      const [rank, suit, rankFlipped, suitFlipped] = glyphs
      expect(rankFlipped).toMatchObject({ x: CARD_W - rank.x, y: CARD_H - rank.y, flip: true })
      expect(suitFlipped).toMatchObject({ x: CARD_W - suit.x, y: CARD_H - suit.y, flip: true })
    }
  })
})
