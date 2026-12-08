import { useSyncExternalStore } from 'react'
import type { Discipline } from '@/features/disciplines/types'
import type { Mark } from '@/lib/scoring'

export type BackdropMode =
  | { kind: 'idle'; solved: boolean }
  | { kind: 'countdown'; startedAt: number }
  | { kind: 'result'; marks: Mark[]; passed: boolean }

export interface BackdropView {
  count: number
  aspect: number
  cols?: number
  room?: number
  mode: BackdropMode
}

export const tileAspect = (d: Discipline) => (d.tile === 'card' ? 5 / 7 : d.wideCells ? 3 : 1)

interface State {
  view: BackdropView | null
  active: boolean
}

export const ROOMY = '(min-width: 960px) and (min-height: 800px)'
export const WIDE = '(min-width: 720px)'
export const stage = document.createElement('div')

let state: State = { view: null, active: false }
const listeners = new Set<() => void>()

function set(next: State) {
  state = next
  listeners.forEach((l) => l())
}

export const showBackdrop = (view: BackdropView) => set({ view, active: true })
export const hideBackdrop = () => set({ ...state, active: false })

export function useBackdrop(): State {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => state,
  )
}
