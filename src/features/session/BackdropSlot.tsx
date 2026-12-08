import { useLayoutEffect, useRef, useState } from 'react'
import { cx } from '@/utils/cx'
import { useMedia } from '@/utils/useMedia'
import styles from './Backdrop.module.css'
import { hideBackdrop, ROOMY, showBackdrop, stage, WIDE, type BackdropView } from './backdropStage'

export function BackdropSlot({
  count,
  aspect,
  cols,
  mode,
  variant,
}: BackdropView & { variant: 'fill' | 'cover' | 'band' }) {
  const fits = useMedia(variant === 'fill' ? ROOMY : WIDE)
  const root = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)

  useLayoutEffect(() => {
    if (!fits || !root.current) return
    stage.className = styles.stage
    const el = root.current
    el.appendChild(stage)
    setRoom(el.clientHeight)
    const observer = new ResizeObserver(() => setRoom(el.clientHeight))
    observer.observe(el)
    return () => {
      observer.disconnect()
      stage.remove()
      hideBackdrop()
    }
  }, [fits])

  useLayoutEffect(() => {
    if (fits && room > 0) showBackdrop({ count, aspect, cols, room, mode })
  }, [fits, count, aspect, cols, room, mode])

  if (!fits) return null
  return (
    <div
      ref={root}
      className={cx(styles.root, styles[variant])}
      data-testid="backdrop"
      data-count={count}
      aria-hidden="true"
    />
  )
}
