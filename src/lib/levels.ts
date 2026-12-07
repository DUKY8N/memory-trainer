export interface Level {
  count: number
  pass: number | null
}

export const MAX_LEVEL = 10

export const allCorrect = (counts: number[]): Level[] =>
  counts.map((count, i) => ({ count, pass: i === counts.length - 1 ? null : count }))

export function levelOf(levels: Level[], level: number): Level {
  return levels[Math.max(1, Math.min(levels.length, level)) - 1]
}

export function passes(level: Level, correct: number): boolean {
  return level.pass !== null && correct >= level.pass
}
