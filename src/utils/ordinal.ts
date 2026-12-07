const rules = new Intl.PluralRules('en', { type: 'ordinal' })
const SUFFIX: Record<string, string> = { one: 'st', two: 'nd', few: 'rd' }

export const ordinal = (n: number) => `${n}${SUFFIX[rules.select(n)] ?? 'th'}`
