import type { Discipline } from '@/features/disciplines/types'
import { GuideItem, type Row } from './GuideItem'
import { GuideSection } from './GuideSection'

const MEMO_KEYS: Row[] = [
  ['→ ←', '다음, 이전'],
  ['Space, ↑', '처음으로 돌아가기'],
  ['Enter', '끝내기'],
]
const MEMO_NOTE = '마지막에서 → 를 빠르게 두 번 누르거나 다 외웠어요 버튼으로도 끝낼 수 있습니다.'

const SHIFT_KEYS: Row[] = [
  ['+', '빈 칸 끼워 넣기 (뒤를 한 칸씩 밉니다)'],
  ['−', '칸 지우기 (뒤를 한 칸씩 당깁니다)'],
]

export function Shortcuts({ discipline: d }: { discipline: Discipline }) {
  return (
    <GuideSection title="단축키">
      <GuideItem title="암기" rows={MEMO_KEYS} note={MEMO_NOTE} />
      <GuideItem title="회상" rows={[...d.recallKeys, ...SHIFT_KEYS]} />
    </GuideSection>
  )
}
