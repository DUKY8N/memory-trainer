import { Button } from '@/components/Button'
import { Header } from '@/components/Header'
import { Steps } from '@/components/Steps'

const STEPS = ['암기', '회상', '결과'] as const
export type Step = (typeof STEPS)[number]

export function RunHeader({
  step,
  onHome,
  onQuit,
}: {
  step?: Step
  onHome: () => void
  onQuit?: () => void
}) {
  return (
    <Header onHome={onHome} action={onQuit && <Button onClick={onQuit}>그만두기</Button>}>
      <Steps label="진행 단계" steps={STEPS} current={step} />
    </Header>
  )
}
