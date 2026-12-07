export interface Level {
  count: number
  pass: number
}

export const MAX_LEVEL = 10

export const allCorrect = (counts: number[]): Level[] =>
  counts.map((count) => ({ count, pass: count }))

export function levelOf(levels: Level[], level: number): Level {
  return levels[Math.max(1, Math.min(levels.length, level)) - 1]
}

export function passes(level: Level, correct: number): boolean {
  return correct >= level.pass
}
