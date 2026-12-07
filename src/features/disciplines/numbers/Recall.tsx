import { useEffect, useRef, useState } from 'react'
import type { RecallProps } from '@/features/disciplines/types'
import { deleteAt, insertAt } from '@/lib/recall'
import { chunk } from '@/utils/chunk'
import { clamp } from '@/utils/clamp'
import { GROUP } from './group'
import styles from './Recall.module.css'

export function Recall({ items, answer, setAnswer }: RecallProps) {
  const [pos, setPos] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const activeRef = useRef<HTMLSpanElement>(null)
  const last = items.length - 1

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' })
  }, [pos])

  const type = (text: string) => {
    const digits = text.replace(/\D/g, '')
    if (!digits) return
    const next = answer.slice()
    let p = pos
    for (const ch of digits) {
      next[p] = ch
      if (p === last) break
      p++
    }
    setAnswer(next)
    setPos(p)
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    const move = (to: number) => setPos(clamp(to, 0, last))
    if (e.key === 'Backspace') {
      const next = answer.slice()
      const target = pos === last && next[pos] !== '' ? pos : pos - 1
      if (target >= 0) {
        next[target] = ''
        setAnswer(next)
        setPos(target)
      }
    } else if (e.key === '+') setAnswer(insertAt(answer, pos))
    else if (e.key === '-') setAnswer(deleteAt(answer, pos))
    else if (e.key === 'ArrowLeft') move(pos - 1)
    else if (e.key === 'ArrowRight') move(pos + 1)
    else if (e.key === 'ArrowUp') move(pos - GROUP)
    else if (e.key === 'ArrowDown') move(pos + GROUP)
    else return
    e.preventDefault()
  }

  const groups = chunk(
    items.map((_, i) => i),
    GROUP,
  )

  return (
    <div className={styles.root} data-testid="num-recall" onClick={() => inputRef.current?.focus()}>
      <input
        ref={inputRef}
        className={styles.input}
        aria-label={`숫자 입력, ${pos + 1}번째 자리`}
        inputMode="numeric"
        autoComplete="off"
        autoFocus
        value=""
        onChange={(e) => type(e.target.value)}
        onKeyDown={onKeyDown}
      />
      <div className={styles.grid}>
        {groups.map((g, gi) => (
          <span className={styles.group} key={gi}>
            {g.map((i) => (
              <span
                key={i}
                ref={i === pos ? activeRef : undefined}
                className={styles.cell}
                aria-current={i === pos ? 'true' : undefined}
                data-testid="num-cell"
                onClick={() => setPos(i)}
              >
                {answer[i]}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}
