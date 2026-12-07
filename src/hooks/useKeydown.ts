import { useEffect, useEffectEvent } from 'react'

export function useKeydown(handler: (e: KeyboardEvent) => void, enabled = true) {
  const onKeydown = useEffectEvent(handler)

  useEffect(() => {
    if (!enabled) return
    const listener = (e: KeyboardEvent) => onKeydown(e)
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [enabled])
}
