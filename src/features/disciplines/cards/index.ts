import type { Discipline } from '@/features/disciplines/types'
import { allCorrect } from '@/lib/levels'
import { sample } from '@/utils/rng'
import { CardFace } from './CardFace'
import { CARD_FONT, CARD_WEIGHT, DECK } from './deck'
import { Memorize } from './Memorize'
import { Recall } from './Recall'

export const cards: Discipline = {
  id: 'cards',
  name: '카드',
  unit: '장',
  noun: '카드',
  nounObj: '카드를',
  nounSubj: '카드가',
  countLabel: '카드 수',
  levels: allCorrect([4, 8, 12, 16, 21, 26, 32, 38, 44, 52]),
  recallKeys: [
    ['칸', '고른 뒤 아래에서 카드를 누릅니다'],
    ['놓은 카드', '누르면 아래로 돌아갑니다'],
    ['칸 번호', '그 자리에 빈 칸 끼워 넣기'],
  ],
  tile: 'card',
  generate: (count, rng) => sample(DECK, count, rng),
  preload: () => {
    void import('./CardDeck')
    void document.fonts.load(`${CARD_WEIGHT} 76px ${CARD_FONT}`)
  },
  KeyView: CardFace,
  Memorize,
  Recall,
}
