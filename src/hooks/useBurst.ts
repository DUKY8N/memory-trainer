import { useRef } from 'react'

export function useBurst(times: number, gapMs: number, fire: () => void) {
  const taps = useRef({ count: 0, at: 0 })
  return () => {
    const now = performance.now()
    const t = taps.current
    t.count = now - t.at > gapMs ? 1 : t.count + 1
    t.at = now
    if (t.count < times) return
    t.count = 0
    fire()
  }
}
