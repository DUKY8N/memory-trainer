import { NumField } from '@/components/NumField'
import type { Discipline } from '@/features/disciplines/types'
import { MAX_SEC, maxCount, type Run } from '@/lib/settings'
import styles from './CustomFields.module.css'

export function CustomFields({
  discipline: d,
  custom,
  onChange,
}: {
  discipline: Discipline
  custom: Run
  onChange: (next: Run) => void
}) {
  const set = (key: keyof Run) => (v: number) => onChange({ ...custom, [key]: v })
  return (
    <div className={styles.root} data-testid="custom-fields">
      <NumField
        label={d.countLabel}
        value={custom.count}
        min={1}
        max={maxCount(d.levels)}
        onChange={set('count')}
      />
      <NumField
        label="암기 시간 (초)"
        value={custom.memoSec}
        min={1}
        max={MAX_SEC}
        onChange={set('memoSec')}
      />
      <NumField
        label="회상 시간 (초)"
        value={custom.recallSec}
        min={1}
        max={MAX_SEC}
        onChange={set('recallSec')}
      />
      <NumField
        label="자동 넘김 (초)"
        value={custom.autoSec}
        min={0}
        max={MAX_SEC}
        blankZero
        onChange={set('autoSec')}
      />
    </div>
  )
}
