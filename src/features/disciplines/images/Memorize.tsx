import { lazy } from 'react'
import type { MemorizeProps } from '@/features/disciplines/types'
import { DeckMemo } from '@/features/training/DeckMemo'
import { titleOf } from './photos'
import { PhotoView } from './PhotoView'

const PhotoDeck = lazy(() => import('./PhotoDeck'))

export function Memorize({ items, active, autoSec, onDone }: MemorizeProps) {
  return (
    <DeckMemo
      ids={items}
      active={active}
      autoSec={autoSec}
      onDone={onDone}
      labelOf={titleOf}
      deck={(cursor) => <PhotoDeck ids={items} cursor={cursor} />}
      flat={(id) => <PhotoView id={id} />}
    />
  )
}
