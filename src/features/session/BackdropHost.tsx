import { lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { useMedia } from '@/utils/useMedia'
import { ROOMY, stage, useBackdrop } from './backdropStage'

const Backdrop = lazy(() => import('./Backdrop'))

export function BackdropHost() {
  const roomy = useMedia(ROOMY)
  const { view, active } = useBackdrop()
  if (!roomy || !view) return null
  return createPortal(
    <Suspense fallback={null}>
      <Backdrop {...view} active={active} />
    </Suspense>,
    stage,
  )
}
