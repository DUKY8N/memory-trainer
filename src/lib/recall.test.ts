import { describe, expect, it } from 'vitest'
import { deleteAt, insertAt, nextEmpty } from './recall'
import { scoreAnswer } from './scoring'

describe('recall 편집', () => {
  it('끼워 넣으면 뒤가 한 칸씩 밀리고 길이는 그대로다', () => {
    expect(insertAt(['a', 'b', 'c', ''], 1)).toEqual(['a', '', 'b', 'c'])
    expect(insertAt(['a', 'b', 'c'], 0)).toEqual(['', 'a', 'b'])
    expect(insertAt(['a', 'b'], 5)).toEqual(['a', 'b'])
  })

  it('지우면 뒤가 한 칸씩 당겨지고 끝에 빈 칸이 생긴다', () => {
    expect(deleteAt(['a', 'b', 'c'], 0)).toEqual(['b', 'c', ''])
    expect(deleteAt(['a', 'b', 'c'], 2)).toEqual(['a', 'b', ''])
    expect(deleteAt(['a'], -1)).toEqual(['a'])
  })

  it('한 칸 빠뜨린 답은 끼워 넣기로 바로잡을 수 있다', () => {
    const fixed = insertAt(['1', '3', '4', '5', ''], 1)
    fixed[1] = '2'
    expect(scoreAnswer(['1', '2', '3', '4', '5'], fixed).correct).toBe(5)
  })

  it('다음 빈 칸을 찾고, 없으면 제자리', () => {
    expect(nextEmpty(['a', '', 'c', ''], 1)).toBe(3)
    expect(nextEmpty(['', 'b', 'c'], 1)).toBe(0)
    expect(nextEmpty(['a', 'b'], 0)).toBe(0)
  })
})
