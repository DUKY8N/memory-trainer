import { clamp } from '@/utils/clamp'
import { STANDARD_TIME } from './constants'
import { MAX_LEVEL, levelOf, type Level } from './levels'

export interface Run {
  count: number
  memoSec: number
  recallSec: number
  autoSec: number
}

export interface Settings {
  mode: 'level' | 'custom'
  level: number
  custom: Run
}

export const MAX_SEC = 3600
export const maxCount = (levels: Level[]) => levelOf(levels, MAX_LEVEL).count

export const int = (v: unknown, lo: number, hi: number, fallback: number) =>
  typeof v === 'number' && Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : fallback

export const record = (v: unknown): Record<string, unknown> =>
  v && typeof v === 'object' ? (v as Record<string, unknown>) : {}

export function normalizeSettings(levels: Level[], saved: unknown, unlocked: number): Settings {
  const s = record(saved)
  const c = record(s.custom)
  const open = clamp(unlocked, 1, levels.length)
  return {
    mode: s.mode === 'custom' ? 'custom' : 'level',
    level: int(s.level, 1, open, open),
    custom: {
      count: int(c.count, 1, maxCount(levels), levelOf(levels, 1).count),
      memoSec: int(c.memoSec, 1, MAX_SEC, STANDARD_TIME.memoSec),
      recallSec: int(c.recallSec, 1, MAX_SEC, STANDARD_TIME.recallSec),
      autoSec: int(c.autoSec, 0, MAX_SEC, 0),
    },
  }
}

export function toRun(levels: Level[], settings: Settings): Run {
  return settings.mode === 'custom'
    ? { ...settings.custom }
    : { count: levelOf(levels, settings.level).count, ...STANDARD_TIME, autoSec: 0 }
}
