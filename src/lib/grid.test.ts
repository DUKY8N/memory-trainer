import { describe, expect, it } from 'vitest'
import { gridFor } from './grid'

describe('gridFor', () => {
  it('무대가 넓을수록 열이 늘고, 모든 칸이 격자 안에 들어간다', () => {
    for (const count of [1, 4, 8, 30, 52, 80]) {
      for (const tile of [1, 3, 5 / 7]) {
        for (const stage of [1, 2.5, 4]) {
          const { cols, rows } = gridFor(count, tile, stage)
          expect(cols).toBeGreaterThanOrEqual(1)
          expect(cols).toBeLessThanOrEqual(count)
          expect(cols * rows).toBeGreaterThanOrEqual(count)
          expect(cols * (rows - 1)).toBeLessThan(count)
        }
      }
    }
    expect(gridFor(80, 1, 4).cols).toBeGreaterThan(gridFor(80, 1, 1).cols)
  })

  it('가로로 긴 칸은 같은 무대에서 열이 적다', () => {
    expect(gridFor(30, 3, 2.5).cols).toBeLessThan(gridFor(30, 1, 2.5).cols)
    expect(gridFor(8, 1, 2).cols).toBe(4)
  })
})
