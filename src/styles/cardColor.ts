type CardColor = 'paper' | 'shade' | 'edge' | 'black' | 'red'

export function cardColor(name: CardColor): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--mt-card-${name}`).trim()
}
