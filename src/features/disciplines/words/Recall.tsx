import { useRef } from 'react'
import { Field } from '@/components/Field'
import type { RecallProps } from '@/features/disciplines/types'
import { deleteAt, insertAt } from '@/lib/recall'
import { clamp } from '@/utils/clamp'
import styles from './Recall.module.css'

export function Recall({ items, answer, setAnswer }: RecallProps) {
  const listRef = useRef<HTMLOListElement>(null)

  const focusAt = (i: number) => {
    listRef.current?.querySelectorAll('input')[clamp(i, 0, items.length - 1)]?.focus()
  }

  return (
    <ol className={styles.root} data-testid="word-list" ref={listRef}>
      {items.map((_, i) => (
        <Field key={i} as="li" label={i + 1} htmlFor={`word-${i}`}>
          <input
            id={`word-${i}`}
            aria-label={`${i + 1}번째 단어`}
            autoFocus={i === 0}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={answer[i]}
            onChange={(e) => {
              const next = answer.slice()
              next[i] = e.target.value
              setAnswer(next)
            }}
            onKeyDown={(e) => {
              // 한글 조합 중의 Enter는 글자 확정이다
              if (e.nativeEvent.isComposing) return
              if (e.key === '+') setAnswer(insertAt(answer, i))
              else if (e.key === '-') setAnswer(deleteAt(answer, i))
              else if (e.key === 'Enter' || e.key === 'ArrowDown') focusAt(i + 1)
              else if (e.key === 'ArrowUp') focusAt(i - 1)
              else return
              e.preventDefault()
            }}
          />
        </Field>
      ))}
    </ol>
  )
}
