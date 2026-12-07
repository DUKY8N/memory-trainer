import type { ComponentType } from 'react'
import type { Level } from '@/lib/levels'
import type { Rng } from '@/utils/rng'

export interface MemorizeProps {
  items: string[]
  active: boolean
  autoSec: number
  onDone: () => void
}

export interface RecallProps {
  items: string[]
  answer: string[]
  setAnswer: (next: string[]) => void
}

export interface Discipline {
  id: string
  name: string
  unit: string
  noun: string
  nounObj: string
  nounSubj: string
  countLabel: string
  levels: Level[]
  recallKeys: [string, string][]
  tile?: 'card' | 'photo'
  wideCells?: boolean

  generate: (count: number, rng: Rng) => string[]
  preload?: (items: string[]) => void
  normalize?: (input: string) => string
  KeyView?: ComponentType<{ id: string }>
  Memorize: ComponentType<MemorizeProps>
  Recall: ComponentType<RecallProps>
}
