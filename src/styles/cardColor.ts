import { cssToken } from './token'

type CardColor = 'paper' | 'shade' | 'edge' | 'black' | 'red'

export function cardColor(name: CardColor): string {
  return cssToken(`card-${name}`)
}
