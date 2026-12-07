import type { Discipline } from '@/features/disciplines/types'
import { PREP_SEC } from '@/lib/constants'
import type { Run } from '@/lib/settings'
import { GuideItem } from './GuideItem'
import { GuideSection } from './GuideSection'

const duration = (sec: number) => (sec % 60 === 0 ? `${sec / 60}분` : `${sec}초`)

export function Rules({ discipline: d, run }: { discipline: Discipline; run: Run }) {
  return (
    <GuideSection title="규칙">
      <GuideItem
        title="채점"
        note={`점수가 시간보다 먼저입니다. 60초에 10${d.unit} 기록이 30초에 9${d.unit} 기록보다 좋습니다.`}
      >
        <p>
          맞힌 {d.noun} 1{d.unit}마다 1점입니다.
        </p>
      </GuideItem>
      <GuideItem
        title="시간"
        rows={[
          [`준비 ${duration(PREP_SEC)}`, '건너뛰기로 바로 시작할 수 있습니다.'],
          [`암기 ${duration(run.memoSec)}`, '다 외웠으면 시간이 남아도 끝낼 수 있습니다.'],
          [`회상 ${duration(run.recallSec)}`, `외운 ${d.nounObj} 순서대로 채웁니다.`],
        ]}
      />
    </GuideSection>
  )
}
