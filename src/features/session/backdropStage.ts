import { useSyncExternalStore } from 'react'

export interface BackdropView {
  count: number
  aspect: number
  solved: boolean
}

interface State {
  view: BackdropView | null
  active: boolean
}

export const ROOMY = '(min-width: 960px) and (min-height: 800px)'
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
