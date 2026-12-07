import { lazy } from 'react'
import type { MemorizeProps } from '@/features/disciplines/types'
import { DeckMemo } from '@/features/training/DeckMemo'
import { parseCard } from './deck'
import { PlayingCard } from './PlayingCard'

const CardDeck = lazy(() => import('./CardDeck'))

export function Memorize({ items, active, autoSec, onDone }: MemorizeProps) {
  return (
    <DeckMemo
      ids={items}
      active={active}
      autoSec={autoSec}
      onDone={onDone}
      labelOf={(id) => parseCard(id).label}
      deck={(cursor) => <CardDeck ids={items} cursor={cursor} />}
      flat={(id) => <PlayingCard id={id} />}
    />
  )
}
