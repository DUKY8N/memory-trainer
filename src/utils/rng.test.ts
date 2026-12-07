import { describe, expect, it } from 'vitest'
import { createRng, sample, sampleDistinct, shuffle } from './rng'

describe('rng', () => {
  it('같은 시드는 같은 수열을 낸다', () => {
    const a = createRng(42)
    const b = createRng(42)
    expect(Array.from({ length: 20 }, a)).toEqual(Array.from({ length: 20 }, b))
  })

  it('다른 시드는 다른 수열을 낸다', () => {
    expect(createRng(1)()).not.toBe(createRng(2)())
  })

  it('0 이상 1 미만의 값을 낸다', () => {
    const rng = createRng(7)
    for (let i = 0; i < 1000; i++) {
      const v = rng()
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThan(1)
    }
  })

  it('shuffle은 원본을 바꾸지 않고 같은 원소를 돌려준다', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8]
    const out = shuffle(src, createRng(3))
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
    expect(out.slice().sort()).toEqual(src)
  })

  it('sampleDistinct는 같은 그룹에서 하나만 뽑는다', () => {
    const items = ['a1', 'a2', 'a3', 'b1', 'b2', 'c1', 'd1']
    for (let seed = 0; seed < 20; seed++) {
      const out = sampleDistinct(items, 4, createRng(seed), (s) => s[0])
      expect(out).toHaveLength(4)
      expect(new Set(out.map((s) => s[0])).size).toBe(4)
    }
  })

  it('sampleDistinct는 그룹이 모자라면 남은 것으로 채운다', () => {
    const out = sampleDistinct(['a1', 'a2', 'b1'], 3, createRng(1), (s) => s[0])
    expect(out.slice().sort()).toEqual(['a1', 'a2', 'b1'])
  })

  it('sample은 중복 없이 n개를 뽑는다', () => {
    const pool = Array.from({ length: 52 }, (_, i) => i)
    const out = sample(pool, 52, createRng(9))
    expect(new Set(out).size).toBe(52)
    expect(sample(pool, 13, createRng(9))).toEqual(out.slice(0, 13))
  })
})
