export function cssToken(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--mt-${name}`).trim()
}
