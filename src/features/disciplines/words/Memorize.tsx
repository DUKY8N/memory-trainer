import type { MemorizeProps } from '@/features/disciplines/types'
import { FocusMemo } from '@/features/training/FocusMemo'

export function Memorize({ items, active, autoSec, onDone }: MemorizeProps) {
  return (
    <FocusMemo entries={items} numbered wide active={active} autoSec={autoSec} onDone={onDone} />
  )
}
