import { Deck } from '@/features/training/Deck'
import { cardFrontTexture } from './cardTexture'

const SIZE: [number, number] = [1.4, 1.96]

export default function CardDeck({ ids, cursor }: { ids: string[]; cursor: number }) {
  return <Deck ids={ids} cursor={cursor} size={SIZE} textureOf={cardFrontTexture} />
}
