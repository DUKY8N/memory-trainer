import type { Discipline } from '@/features/disciplines/types'
import { sample } from '@/utils/rng'
import { Memorize } from './Memorize'
import { Recall } from './Recall'
import { WORDS_KO } from './words.ko'

export const words: Discipline = {
  id: 'words',
  name: '단어',
  unit: '개',
  noun: '단어',
  nounObj: '단어를',
  nounSubj: '단어가',
  countLabel: '단어 수',
  levels: [
    { count: 6, pass: 4 },
    { count: 10, pass: 7 },
    { count: 14, pass: 10 },
    { count: 18, pass: 12 },
    { count: 22, pass: 15 },
    { count: 26, pass: 18 },
    { count: 30, pass: 20 },
    { count: 35, pass: 24 },
    { count: 42, pass: 28 },
    { count: 50, pass: null },
  ],
  recallKeys: [
    ['Enter', '다음 단어'],
    ['↑ ↓', '이동'],
  ],
  wideCells: true,
  generate: (count, rng) => sample(WORDS_KO, count, rng),
  normalize: (input) => input.normalize('NFC').trim(),
  Memorize,
  Recall,
}
