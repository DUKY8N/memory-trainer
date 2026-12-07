import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useKeydown } from '@/hooks/useKeydown'
import { deleteAt, insertAt, nextEmpty } from '@/lib/recall'
import { cx } from '@/utils/cx'
import styles from './SlotRecall.module.css'

export function SlotRecall({
  pool,
  answer,
  setAnswer,
  render,
  labelOf,
  tile,
}: {
  pool: string[]
  answer: string[]
  setAnswer: (next: string[]) => void
  render: (key: string) => ReactNode
  labelOf: (key: string) => string
  tile: 'card' | 'photo'
}) {
  const [slot, setSlot] = useState(0)
  const slotsRef = useRef<HTMLOListElement>(null)
  const last = answer.length - 1
  const placed = new Set(answer.filter(Boolean))
  // 암기를 →→로 끝낼 때 한 번 더 눌린 →가 여기로 넘어오지 않게, 처음 0.4초는 키를 받지 않는다
  const [openedAt] = useState(() => performance.now())

  useKeydown((e) => {
    if (e.timeStamp - openedAt < 400) return
    if (e.key === '+') setAnswer(insertAt(answer, slot))
    else if (e.key === '-') setAnswer(deleteAt(answer, slot))
    else if (e.key === 'ArrowRight') setSlot(Math.min(last, slot + 1))
    else if (e.key === 'ArrowLeft') setSlot(Math.max(0, slot - 1))
    else return
    e.preventDefault()
  })

  useEffect(() => {
    slotsRef.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' })
  }, [slot])

  const place = (key: string) => {
    const next = answer.slice()
    next[slot] = key
    setAnswer(next)
    setSlot(nextEmpty(next, slot))
  }

  const onBox = (i: number) => {
    setSlot(i)
    if (answer[i] === '') return
    const next = answer.slice()
    next[i] = ''
    setAnswer(next)
  }

  return (
    <div className={cx(styles.root, styles[tile])} data-testid="slot-recall">
      <ol className={styles.slots} ref={slotsRef}>
        {answer.map((key, i) => (
          <li key={i} className={styles.slot}>
            <button
              type="button"
              className={styles.number}
              title="이 자리에 빈 칸 끼워 넣기"
              aria-label={`${i + 1}번 자리에 빈 칸 끼워 넣기`}
              onClick={() => {
                setAnswer(insertAt(answer, i))
                setSlot(i)
              }}
              disabled={i === last && answer[i] === ''}
            >
              {i + 1}
            </button>
            <button
              type="button"
              className={styles.box}
              data-testid="slot"
              data-key={key}
              aria-label={`${i + 1}번 칸${key ? `, ${labelOf(key)} (누르면 되돌림)` : ', 비어 있음'}`}
              aria-current={i === slot ? 'true' : undefined}
              onClick={() => onBox(i)}
            >
              {key && render(key)}
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.pool}>
        {pool.map((key) => (
          <button
            type="button"
            key={key}
            className={styles.item}
            data-testid="pool-item"
            data-key={key}
            aria-label={labelOf(key)}
            style={placed.has(key) ? { visibility: 'hidden' } : undefined}
            onClick={() => place(key)}
          >
            {render(key)}
          </button>
        ))}
      </div>
    </div>
  )
}
