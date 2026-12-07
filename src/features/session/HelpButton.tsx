import { useRef } from 'react'
import { Button } from '@/components/Button'
import type { Discipline } from '@/features/disciplines/types'
import { toRun } from '@/lib/settings'
import { useProgress } from '@/store/progress'
import styles from './HelpButton.module.css'
import { Rules } from './Rules'
import { Shortcuts } from './Shortcuts'

export function HelpButton({ discipline: d }: { discipline: Discipline }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const settings = useProgress((p) => p.disciplines[d.id].settings)

  return (
    <>
      <Button
        variant="icon"
        size="large"
        aria-label="규칙과 단축키 보기"
        onClick={() => dialog.current?.showModal()}
      >
        ?
      </Button>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-label={`${d.name} 설명`}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <div className={styles.body}>
          <Rules discipline={d} run={toRun(d.levels, settings)} />
          <Shortcuts discipline={d} />
          <div className={styles.close}>
            <Button onClick={() => dialog.current?.close()}>닫기</Button>
          </div>
        </div>
      </dialog>
    </>
  )
}
