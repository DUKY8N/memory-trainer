import type { Discipline } from '@/features/disciplines/types'
import { allCorrect } from '@/lib/levels'
import { randomInt } from '@/utils/rng'
import { Memorize } from './Memorize'
import { Recall } from './Recall'

export const numbers: Discipline = {
  id: 'numbers',
  name: '숫자',
  unit: '자리',
  noun: '숫자',
  nounObj: '숫자를',
  nounSubj: '숫자가',
  countLabel: '자릿수',
  levels: allCorrect([8, 12, 18, 24, 30, 40, 50, 60, 70, 80]),
  recallKeys: [
    ['0 – 9', '입력'],
    ['방향키', '이동'],
    ['Backspace', '왼쪽 지우기'],
  ],
  generate: (count, rng) => Array.from({ length: count }, () => String(randomInt(rng, 10))),
  Memorize,
  Recall,
}
