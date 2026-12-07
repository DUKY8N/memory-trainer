import type { Discipline } from './types'

export const amount = (d: Discipline, count: number) => `${d.noun} ${count}${d.unit}`
