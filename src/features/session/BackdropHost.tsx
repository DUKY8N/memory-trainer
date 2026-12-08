import { lazy, Suspense } from 'react'
import { createPortal } from 'react-dom'
import { stage, useBackdrop } from './backdropStage'

const Backdrop = lazy(() => import('./Backdrop'))

export function BackdropHost() {
  const { view, active } = useBackdrop()
  if (!view) return null
  return createPortal(
    <Suspense fallback={null}>
      <Backdrop {...view} active={active} />
    </Suspense>,
    stage,
  )
}
