import type { MemorizeProps } from '@/features/disciplines/types'
import { FocusMemo } from '@/features/training/FocusMemo'
import { chunk } from '@/utils/chunk'
import { GROUP } from './group'

export function Memorize({ items, active, autoSec, onDone }: MemorizeProps) {
  return (
    <FocusMemo
      entries={chunk(items, GROUP).map((g) => g.join(''))}
      active={active}
      autoSec={autoSec}
      onDone={onDone}
    />
  )
}
