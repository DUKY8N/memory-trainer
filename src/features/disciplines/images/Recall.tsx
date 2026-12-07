import { useState } from 'react'
import type { RecallProps } from '@/features/disciplines/types'
import { SlotRecall } from '@/features/training/SlotRecall'
import { createRng, randomSeed, shuffle } from '@/utils/rng'
import { titleOf } from './photos'
import { PhotoView } from './PhotoView'

export function Recall({ items, answer, setAnswer }: RecallProps) {
  const [pool] = useState(() => {
    const mixed = shuffle(items, createRng(randomSeed()))
    const sameOrder = items.length > 1 && mixed.every((id, i) => id === items[i])
    return sameOrder ? [...mixed.slice(1), mixed[0]] : mixed
  })
  return (
    <SlotRecall
      pool={pool}
      answer={answer}
      setAnswer={setAnswer}
      render={(id) => <PhotoView id={id} />}
      labelOf={titleOf}
      tile="photo"
    />
  )
}
