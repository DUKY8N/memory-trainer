import { Moon, Sun } from 'lucide-react'
import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { Button } from './components/Button'
import { Header } from './components/Header'
import { Tabs } from './components/Tabs'
import { DISCIPLINES } from './features/disciplines'
import { BackdropHost } from './features/session/BackdropHost'
import { Session } from './features/session/Session'
import { useBurst } from './hooks/useBurst'
import { update, useProgress } from './store/progress'

const CardStorm = lazy(() => import('./features/storm/CardStorm'))
const STORM_TAPS = 3
const STORM_GAP_MS = 1000

export default function App() {
  const last = useProgress((p) => p.last)
  const dark = useProgress((p) => p.theme === 'dark')
  const [storm, setStorm] = useState(0)
  const burst = useBurst(STORM_TAPS, STORM_GAP_MS, () => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) setStorm(1)
  })
  const tapLogo = () => (storm ? setStorm((n) => n + 1) : burst())

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const current = DISCIPLINES.find((d) => d.id === last) ?? DISCIPLINES[0]

  const header = (
    <Header
      onLogo={tapLogo}
      action={
        <Button
          variant="icon"
          aria-label={dark ? '밝은 테마로 전환' : '어두운 테마로 전환'}
          onClick={() => update((p) => ({ ...p, theme: dark ? 'light' : 'dark' }))}
        >
          {dark ? (
            <Sun
              size={16}
              strokeWidth={2}
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
            />
          ) : (
            <Moon
              size={16}
              strokeWidth={2}
              strokeLinecap="square"
              strokeLinejoin="miter"
              aria-hidden="true"
            />
          )}
        </Button>
      }
    >
      <Tabs
        label="종목"
        items={DISCIPLINES}
        current={current.id}
        onChange={(id) => update((p) => ({ ...p, last: id }))}
      />
    </Header>
  )

  return (
    <>
      <Session key={current.id} discipline={current} header={header} />
      <BackdropHost />
      {storm > 0 && (
        <Suspense fallback={null}>
          <CardStorm bursts={storm} onDone={() => setStorm(0)} />
        </Suspense>
      )}
    </>
  )
}
