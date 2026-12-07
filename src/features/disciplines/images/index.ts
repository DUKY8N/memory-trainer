import type { Discipline } from '@/features/disciplines/types'
import { allCorrect } from '@/lib/levels'
import { sampleDistinct } from '@/utils/rng'
import { Memorize } from './Memorize'
import { PHOTOS, srcOf } from './photos'
import { PhotoView } from './PhotoView'
import { Recall } from './Recall'

export const images: Discipline = {
  id: 'images',
  name: '이미지',
  unit: '개',
  noun: '사진',
  nounObj: '사진을',
  nounSubj: '사진이',
  countLabel: '사진 수',
  levels: allCorrect([6, 8, 10, 12, 14, 16, 18, 22, 26, 30]),
  recallKeys: [
    ['칸', '고른 뒤 아래에서 사진을 누릅니다'],
    ['놓은 사진', '누르면 아래로 돌아갑니다'],
    ['칸 번호', '그 자리에 빈 칸 끼워 넣기'],
  ],
  tile: 'photo',
  generate: (count, rng) => sampleDistinct(PHOTOS, count, rng, (p) => p.topic).map((p) => p.id),
  preload: (ids) => {
    for (const id of ids) new Image().src = srcOf(id)
    void import('./PhotoDeck')
  },
  KeyView: PhotoView,
  Memorize,
  Recall,
}
