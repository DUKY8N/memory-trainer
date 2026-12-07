import { useEffect, useEffectEvent, useState } from 'react'

export function useElapsed(startedAt: number, limitSec: number, onExpire: () => void): number {
  const [now, setNow] = useState(startedAt)
  const expire = useEffectEvent(onExpire)

  useEffect(() => {
    const limitMs = limitSec * 1000
    let fired = false
    const tick = () => {
      const t = performance.now()
      setNow(t)
      if (limitMs > 0 && !fired && t - startedAt >= limitMs) {
        fired = true
        clearInterval(timer)
        expire()
      }
    }
    const timer = setInterval(tick, 100)
    return () => clearInterval(timer)
  }, [limitSec, startedAt])

  const ms = Math.max(0, now - startedAt)
  return limitSec > 0 ? Math.min(ms, limitSec * 1000) : ms
}
