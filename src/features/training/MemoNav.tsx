import { ChevronLeft, ChevronRight, SkipBack } from 'lucide-react'
import { Button } from '@/components/Button'
import styles from './MemoNav.module.css'

export function MemoNav({
  cursor,
  total,
  setCursor,
}: {
  cursor: number
  total: number
  setCursor: (n: number) => void
}) {
  return (
    <div className={styles.root}>
      <Button
        variant="icon"
        aria-label="처음으로"
        onClick={() => setCursor(0)}
        disabled={cursor === 0}
      >
        <SkipBack size={16} aria-hidden="true" />
      </Button>
      <Button
        variant="icon"
        aria-label="이전"
        onClick={() => setCursor(cursor - 1)}
        disabled={cursor === 0}
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </Button>
      <span data-testid="memo-position">
        {cursor + 1} / {total}
      </span>
      <Button
        variant="icon"
        aria-label="다음"
        onClick={() => setCursor(cursor + 1)}
        disabled={cursor === total - 1}
      >
        <ChevronRight size={16} aria-hidden="true" />
      </Button>
    </div>
  )
}
