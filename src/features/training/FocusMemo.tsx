import { useEffect, useRef } from 'react'
import { cx } from '@/utils/cx'
import styles from './FocusMemo.module.css'
import { MemoNav } from './MemoNav'
import { useCursor } from './useCursor'

export function FocusMemo({
  entries,
  numbered,
  wide,
  active,
  autoSec,
  onDone,
}: {
  entries: string[]
  numbered?: boolean
  wide?: boolean
  active: boolean
  autoSec: number
  onDone: () => void
}) {
  const [cursor, setCursor] = useCursor(entries.length, { active, autoSec, onDone })
  const currentRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (active) currentRef.current?.scrollIntoView({ block: 'nearest' })
  }, [active, cursor])

  return (
    <div className={styles.root} data-testid="memo">
      <div className={styles.stage}>
        <div className={styles.focus} aria-live="polite">
          {entries[cursor]}
        </div>
        <MemoNav cursor={cursor} total={entries.length} setCursor={setCursor} />
      </div>
      <ol className={cx(styles.list, wide && styles.text)}>
        {entries.map((entry, i) => (
          <li key={i}>
            <button
              type="button"
              ref={i === cursor ? currentRef : undefined}
              className={styles.item}
              aria-current={i === cursor ? 'true' : undefined}
              data-seen={i < cursor || undefined}
              data-testid="memo-item"
              onClick={() => setCursor(i)}
            >
              {numbered && <span className={styles.index}>{i + 1}</span>}
              {entry}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
