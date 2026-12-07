import { clamp } from '@/utils/clamp'

export function gridFor(count: number, tileAspect: number, stageAspect: number) {
  const cols = clamp(Math.round(Math.sqrt((count * stageAspect) / tileAspect)), 1, count)
  return { cols, rows: Math.ceil(count / cols) }
}
