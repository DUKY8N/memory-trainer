import { useSyncExternalStore } from 'react'
import { restore, type Catalog, type DisciplineRecord, type Progress } from '@/lib/progress'

const KEY = 'memory-trainer:progress'

function read(catalog: Catalog): Progress {
  try {
    return restore(JSON.parse(localStorage.getItem(KEY) ?? 'null'), catalog)
  } catch {
    return restore(null, catalog)
  }
}

function write(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress))
  } catch {
    // 저장이 막혀 있어도(사생활 보호 모드 등) 훈련은 계속한다
  }
}

let state: Progress = { version: 2, disciplines: {} }

export function initProgress(catalog: Catalog) {
  state = read(catalog)
}

const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function update(fn: (progress: Progress) => Progress) {
  state = fn(state)
  write(state)
  listeners.forEach((listener) => listener())
}

export function updateRecord(id: string, fn: (record: DisciplineRecord) => DisciplineRecord) {
  update((p) => ({ ...p, disciplines: { ...p.disciplines, [id]: fn(p.disciplines[id]) } }))
}

export function useProgress<T>(select: (progress: Progress) => T): T {
  return useSyncExternalStore(subscribe, () => select(state))
}
