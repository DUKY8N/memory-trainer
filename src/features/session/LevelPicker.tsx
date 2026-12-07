import { Lock } from 'lucide-react'
import type { Discipline } from '@/features/disciplines/types'
import styles from './LevelPicker.module.css'

export function LevelPicker({
  discipline: d,
  level,
  unlocked,
  onChange,
}: {
  discipline: Discipline
  level: number
  unlocked: number
  onChange: (level: number) => void
}) {
  const partial = d.levels.some((l) => l.pass !== null && l.pass < l.count)
  return (
    <>
      <div className={styles.root}>
        {d.levels.map((l, i) => {
          const n = i + 1
          const locked = n > unlocked
          return (
            <button
              type="button"
              key={n}
              className={styles.level}
              data-testid="level"
              aria-pressed={n === level}
              aria-label={`레벨 ${n}, ${l.count}${d.unit}${locked ? ', 잠김' : n < unlocked ? ', 통과' : ''}`}
              disabled={locked}
              onClick={() => onChange(n)}
            >
              <span className={styles.number}>
                {n}
                {locked && <Lock size={11} strokeWidth={2} aria-hidden="true" />}
              </span>
              <span className={styles.count}>
                {l.count}
                {d.unit}
              </span>
            </button>
          )
        })}
      </div>
      <p className="note">{partial ? '2/3 이상 맞히면' : '전부 맞히면'} 다음 레벨이 열립니다.</p>
    </>
  )
}
