import { Check } from 'lucide-react'
import type { Discipline } from '@/features/disciplines/types'
import { cleared } from '@/lib/progress'
import type { Best } from '@/lib/scoring'
import styles from './LevelPicker.module.css'

export function LevelPicker({
  discipline: d,
  level,
  bests,
  onChange,
}: {
  discipline: Discipline
  level: number
  bests: Record<number, Best>
  onChange: (level: number) => void
}) {
  const partial = d.levels.some((l) => l.pass < l.count)
  return (
    <>
      <div className={styles.root}>
        {d.levels.map((l, i) => {
          const n = i + 1
          const done = cleared(d.levels, bests, n)
          return (
            <button
              type="button"
              key={n}
              className={styles.level}
              data-testid="level"
              aria-pressed={n === level}
              data-solved={done || undefined}
              aria-label={`레벨 ${n}, ${l.count}${d.unit}${done ? ', 통과' : ''}`}
              onClick={() => onChange(n)}
            >
              <span className={styles.number}>
                {n}
                {done && <Check size={11} strokeWidth={2} aria-hidden="true" />}
              </span>
              <span className={styles.count}>
                {l.count}
                {d.unit}
              </span>
            </button>
          )
        })}
      </div>
      <p className="note">{partial ? '2/3 이상 맞히면' : '전부 맞히면'} 통과입니다.</p>
    </>
  )
}
