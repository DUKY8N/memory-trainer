import { useLayoutEffect, useRef } from 'react'
import { useMedia } from '@/utils/useMedia'
import styles from './Backdrop.module.css'
import { hideBackdrop, ROOMY, showBackdrop, stage, type BackdropView } from './backdropStage'

export function BackdropSlot({ count, aspect, solved }: BackdropView) {
  const roomy = useMedia(ROOMY)
  const root = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (!roomy || !root.current) return
    stage.className = styles.stage
    root.current.appendChild(stage)
    return () => {
      stage.remove()
      hideBackdrop()
    }
  }, [roomy])

  useLayoutEffect(() => {
    if (roomy) showBackdrop({ count, aspect, solved })
  }, [roomy, count, aspect, solved])

  if (!roomy) return null
  return (
    <div
      ref={root}
      className={styles.root}
      data-testid="backdrop"
      data-count={count}
      aria-hidden="true"
    />
  )
}
