export type Mark = 'correct' | 'wrong' | 'empty'

export interface Score {
  marks: Mark[]
  correct: number
  total: number
}

export function scoreAnswer(
  keys: readonly string[],
  answer: readonly string[],
  normalize: (s: string) => string = (s) => s,
): Score {
  const marks = keys.map((key, i): Mark => {
    const given = normalize(answer[i] ?? '')
    if (given === '') return 'empty'
    return given === normalize(key) ? 'correct' : 'wrong'
  })
  const correct = marks.filter((m) => m === 'correct').length
  const total = keys.length
  return { marks, correct, total }
}

export interface Best {
  correct: number
  total: number
  memoMs: number
  at: number
}

export function isBetter(next: Best, prev: Best | undefined): boolean {
  if (!prev) return next.correct > 0
  if (next.correct !== prev.correct) return next.correct > prev.correct
  return next.memoMs < prev.memoMs
}
