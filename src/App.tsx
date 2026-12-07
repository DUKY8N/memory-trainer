import { Moon, Sun } from 'lucide-react'
import { useLayoutEffect } from 'react'
import { Button } from './components/Button'
import { Header } from './components/Header'
import { Tabs } from './components/Tabs'
import { DISCIPLINES } from './features/disciplines'
import { BackdropHost } from './features/session/BackdropHost'
import { Session } from './features/session/Session'
import { update, useProgress } from './store/progress'

export default function App() {
  const last = useProgress((p) => p.last)
  const dark = useProgress((p) => p.theme === 'dark')

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  const current = DISCIPLINES.find((d) => d.id === last) ?? DISCIPLINES[0]

  const header = (
    <Header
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
    </>
  )
}
