import { MAX_LEVEL, levelOf, passes, type Level } from './levels'
import { isBetter, type Best } from './scoring'
import { int, normalizeSettings, record, type Settings } from './settings'

export interface Outcome {
  passed: boolean
  newBest: boolean
}

export interface DisciplineRecord {
  settings: Settings
  unlocked: number
  bests: Record<number, Best>
}

export interface Progress {
  version: 2
  last?: string
  theme?: 'light' | 'dark'
  disciplines: Record<string, DisciplineRecord>
}

export type Catalog = readonly { id: string; levels: Level[] }[]

const best = (v: unknown): Best | undefined => {
  const b = record(v)
  return [b.correct, b.total, b.memoMs].every((n) => typeof n === 'number')
    ? {
        correct: b.correct as number,
        total: b.total as number,
        memoMs: b.memoMs as number,
        at: int(b.at, 0, Infinity, 0),
      }
    : undefined
}

function sanitize(levels: Level[], raw: unknown): DisciplineRecord {
  const r = record(raw)
  const unlocked = int(r.unlocked, 1, MAX_LEVEL, 1)
  const bests: Record<number, Best> = {}
  for (const [level, value] of Object.entries(record(r.bests))) {
    const b = best(value)
    if (b && Number(level) >= 1 && Number(level) <= MAX_LEVEL) bests[Number(level)] = b
  }
  return { unlocked, settings: normalizeSettings(levels, r.settings, unlocked), bests }
}

export function restore(raw: unknown, catalog: Catalog): Progress {
  const p = record(raw)
  const saved = record(p.version === 2 ? p.disciplines : undefined)
  return {
    version: 2,
    last: catalog.find((d) => d.id === p.last)?.id,
    theme: p.theme === 'dark' ? 'dark' : p.theme === 'light' ? 'light' : undefined,
    disciplines: Object.fromEntries(catalog.map((d) => [d.id, sanitize(d.levels, saved[d.id])])),
  }
}

export function settle(
  levels: Level[],
  rec: DisciplineRecord,
  played: Settings,
  result: { correct: number; total: number; memoMs: number; at: number },
): { record: DisciplineRecord; outcome: Outcome } {
  if (played.mode === 'custom') return { record: rec, outcome: { passed: false, newBest: false } }

  const passed = passes(levelOf(levels, played.level), result.correct)
  const newBest = isBetter(result, rec.bests[played.level])
  const up = Math.min(MAX_LEVEL, played.level + 1)
  return {
    outcome: { passed, newBest },
    record: {
      unlocked: passed ? Math.max(rec.unlocked, up) : rec.unlocked,
      settings:
        passed && rec.settings.level === played.level
          ? { ...rec.settings, level: up }
          : rec.settings,
      bests: newBest ? { ...rec.bests, [played.level]: result } : rec.bests,
    },
  }
}
