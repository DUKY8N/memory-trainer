import { useMemo, type ReactNode } from 'react'
import { Button } from '@/components/Button'
import { Group } from '@/components/Group'
import { Panel, type Pair } from '@/components/Panel'
import { Screen } from '@/components/Screen'
import { Toggle } from '@/components/Toggle'
import { amount } from '@/features/disciplines/amount'
import type { Discipline } from '@/features/disciplines/types'
import { levelOf } from '@/lib/levels'
import { cleared } from '@/lib/progress'
import { toRun, type Settings } from '@/lib/settings'
import { updateRecord, useProgress } from '@/store/progress'
import { formatClock, formatMs } from '@/utils/formatTime'
import { BackdropSlot } from './BackdropSlot'
import { tileAspect, type BackdropMode } from './backdropStage'
import { CustomFields } from './CustomFields'
import { HelpButton } from './HelpButton'
import { LevelPicker } from './LevelPicker'

const MODES: { value: Settings['mode']; label: string }[] = [
  { value: 'level', label: '레벨' },
  { value: 'custom', label: '커스텀' },
]

export function SetupScreen({
  discipline: d,
  header,
  onStart,
}: {
  discipline: Discipline
  header: ReactNode
  onStart: (settings: Settings) => void
}) {
  const { settings, bests } = useProgress((p) => p.disciplines[d.id])
  const setSettings = (next: Settings) => updateRecord(d.id, (r) => ({ ...r, settings: next }))
  const custom = settings.mode === 'custom'
  const run = toRun(d.levels, settings)
  const pass = levelOf(d.levels, settings.level).pass
  const best = bests[settings.level]

  const solved = !custom && cleared(d.levels, bests, settings.level)
  const mode = useMemo<BackdropMode>(() => ({ kind: 'idle', solved }), [solved])

  const pairs: Pair[] = [
    { label: '암기', value: formatClock(run.memoSec * 1000) },
    { label: '회상', value: formatClock(run.recallSec * 1000) },
  ]
  if (!custom) {
    pairs.push({ label: '통과', value: `${pass}${d.unit}` })
    pairs.push(
      best
        ? {
            label: '최고 기록',
            value: `${best.correct}/${best.total} · ${formatMs(best.memoMs)}`,
            tone: 'record',
          }
        : { label: '최고 기록', value: '없음', tone: 'none' },
    )
  }

  return (
    <Screen
      name="setup"
      header={header}
      title={d.name}
      intro={`무작위 ${d.nounObj} 최대한 정확하고 빠르게 외웁니다.\n레벨이 오를수록 외울 ${d.nounSubj} 늘어납니다.`}
    >
      <Group
        title="훈련 고르기"
        action={
          <Toggle
            label="모드"
            options={MODES}
            value={settings.mode}
            onChange={(mode) => setSettings({ ...settings, mode })}
          />
        }
      >
        {custom ? (
          <CustomFields
            discipline={d}
            custom={settings.custom}
            onChange={(next) => setSettings({ ...settings, custom: next })}
          />
        ) : (
          <LevelPicker
            discipline={d}
            level={settings.level}
            bests={bests}
            onChange={(level) => setSettings({ ...settings, level })}
          />
        )}
      </Group>

      <Panel
        wide
        kicker="이번 판"
        title={`${custom ? '커스텀' : `레벨 ${settings.level}`} · ${amount(d, run.count)}`}
        pairs={pairs}
      >
        <HelpButton discipline={d} />
        <Button variant="primary" onClick={() => onStart(settings)} autoFocus>
          시작
        </Button>
      </Panel>

      <BackdropSlot count={run.count} aspect={tileAspect(d)} mode={mode} variant="fill" />
    </Screen>
  )
}
