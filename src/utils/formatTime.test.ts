import { describe, expect, it } from 'vitest'
import { formatClock, formatMs } from './formatTime'

describe('formatTime', () => {
  it('시간을 읽기 좋게 쓴다', () => {
    expect(formatMs(12_340)).toBe('0:12.3')
    expect(formatMs(75_500)).toBe('1:15.5')
    expect(formatMs(59_960)).toBe('1:00.0')
    expect(formatMs(-5)).toBe('0:00.0')
    expect(formatClock(61_000)).toBe('1:01')
    expect(formatClock(-5)).toBe('0:00')
  })
})
