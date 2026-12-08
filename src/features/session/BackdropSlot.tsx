import { useLayoutEffect, useRef } from 'react'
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

  useLayoutEffect(() => {
    if (!fits || !root.current) return
    stage.className = styles.stage
    root.current.appendChild(stage)
    return () => {
      stage.remove()
      hideBackdrop()
    }
  }, [fits])

  useLayoutEffect(() => {
    if (fits) showBackdrop({ count, aspect, cols, mode })
  }, [fits, count, aspect, cols, mode])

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
