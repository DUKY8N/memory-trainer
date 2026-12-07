import { useEffect, useRef, useState } from 'react'
import { useKeydown } from '@/hooks/useKeydown'
import { clamp } from '@/utils/clamp'

const DOUBLE_PRESS_MS = 500

export function useCursor(
  total: number,
  { active, autoSec, onDone }: { active: boolean; autoSec: number; onDone: () => void },
): [number, (next: number) => void] {
  const [raw, setRaw] = useState(0)
  const last = total - 1
  const cursor = clamp(raw, 0, last)
  const setCursor = (n: number) => setRaw(clamp(n, 0, last))
  const lastRightAtEnd = useRef(-Infinity)

  useKeydown((e) => {
    const target = e.target as HTMLElement | null
    if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return
    if (e.key === 'ArrowRight') {
      if (cursor < last) setCursor(cursor + 1)
      else if (e.timeStamp - lastRightAtEnd.current < DOUBLE_PRESS_MS) onDone()
      else lastRightAtEnd.current = e.timeStamp
    } else if (e.key === 'ArrowLeft') setCursor(cursor - 1)
    else if (e.key === ' ' || e.key === 'ArrowUp') setCursor(0)
    else if (e.key === 'Enter') onDone()
    else return
    e.preventDefault()
  }, active)

  useEffect(() => {
    if (!active || autoSec <= 0 || total <= 1) return
    const timer = setInterval(
      () => setRaw((c) => Math.min(total - 1, c + 1)),
      (autoSec * 1000) / total,
    )
    return () => clearInterval(timer)
  }, [active, autoSec, total])

  return [cursor, setCursor]
}
