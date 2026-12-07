import type { RecallProps } from '@/features/disciplines/types'
import { SlotRecall } from '@/features/training/SlotRecall'
import { CardFace } from './CardFace'
import { DECK, parseCard } from './deck'

const POOL = DECK.slice()

export function Recall({ answer, setAnswer }: RecallProps) {
  return (
    <SlotRecall
      pool={POOL}
      answer={answer}
      setAnswer={setAnswer}
      render={(id) => <CardFace id={id} />}
      labelOf={(id) => parseCard(id).label}
      tile="card"
    />
  )
}
