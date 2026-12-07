import { Suspense, useRef, type ReactNode } from 'react'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import styles from './DeckMemo.module.css'
import { MemoNav } from './MemoNav'
import { useCursor } from './useCursor'

export function DeckMemo({
  ids,
  active,
  autoSec,
  onDone,
  labelOf,
  deck,
  flat,
}: {
  ids: string[]
  active: boolean
  autoSec: number
  onDone: () => void
  labelOf: (id: string) => string
  deck: (cursor: number) => ReactNode
  flat: (id: string) => ReactNode
}) {
  const [cursor, setCursor] = useCursor(ids.length, { active, autoSec, onDone })
  const swipeStart = useRef<number | null>(null)

  return (
    <div className={styles.root} data-testid="deck" data-current={ids[cursor]}>
      <div
        className={styles.stage}
        onPointerDown={(e) => {
          swipeStart.current = e.clientX
        }}
        onPointerUp={(e) => {
          const dx = e.clientX - (swipeStart.current ?? e.clientX)
          swipeStart.current = null
          setCursor(dx > 40 ? cursor - 1 : cursor + 1)
        }}
      >
        <ErrorBoundary
          fallback={
            <div className={styles.flat} data-testid="deck-flat">
              {flat(ids[cursor])}
            </div>
          }
        >
          <Suspense fallback={null}>{deck(cursor)}</Suspense>
        </ErrorBoundary>
      </div>
      <p className="sr-only" aria-live="polite">
        {labelOf(ids[cursor])}
      </p>
      <MemoNav cursor={cursor} total={ids.length} setCursor={setCursor} />
    </div>
  )
}
