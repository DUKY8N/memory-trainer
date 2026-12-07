export type Rng = () => number

export function createRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function randomSeed(): number {
  return (Math.random() * 0xffffffff) >>> 0
}

export function randomInt(rng: Rng, maxExclusive: number): number {
  return Math.floor(rng() * maxExclusive)
}

export function shuffle<T>(items: readonly T[], rng: Rng): T[] {
  const out = items.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1)
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

export function sample<T>(items: readonly T[], n: number, rng: Rng): T[] {
  return shuffle(items, rng).slice(0, n)
}

export function sampleDistinct<T>(
  items: readonly T[],
  n: number,
  rng: Rng,
  groupOf: (item: T) => string,
): T[] {
  const mixed = shuffle(items, rng)
  const seen = new Set<string>()
  const picked: T[] = []
  const rest: T[] = []
  for (const item of mixed) {
    const group = groupOf(item)
    if (picked.length < n && !seen.has(group)) {
      seen.add(group)
      picked.push(item)
    } else rest.push(item)
  }
  return picked.concat(rest.slice(0, Math.max(0, n - picked.length)))
}
