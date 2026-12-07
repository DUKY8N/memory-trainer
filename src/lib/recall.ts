export function insertAt(answer: readonly string[], i: number): string[] {
  if (i < 0 || i >= answer.length) return answer.slice()
  return [...answer.slice(0, i), '', ...answer.slice(i, -1)]
}

export function deleteAt(answer: readonly string[], i: number): string[] {
  if (i < 0 || i >= answer.length) return answer.slice()
  return [...answer.slice(0, i), ...answer.slice(i + 1), '']
}

export function nextEmpty(answer: readonly string[], from: number): number {
  for (let step = 1; step <= answer.length; step++) {
    const i = (from + step) % answer.length
    if (answer[i] === '') return i
  }
  return from
}
