import { Deck } from '@/features/training/Deck'
import { srcOf } from './photos'
import { photoTexture } from './photoTexture'

const SIZE: [number, number] = [1.9, 1.9]

export default function PhotoDeck({ ids, cursor }: { ids: string[]; cursor: number }) {
  return (
    <Deck
      ids={ids}
      cursor={cursor}
      size={SIZE}
      textureOf={(id, onReady) => photoTexture(srcOf(id), onReady)}
    />
  )
}
