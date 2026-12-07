import type { ReactNode } from 'react'
import styles from './Header.module.css'

const LOGO = (
  <>
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <path d="M0 0H24L50 46L76 0H100V100H0Z" fill="currentColor" />
    </svg>
    <span>
      <b>Memory</b> Trainer
    </span>
  </>
)

export function Header({
  children,
  action,
  onHome,
}: {
  children: ReactNode
  action?: ReactNode
  onHome?: () => void
}) {
  return (
    <header className={styles.root}>
      <div className={styles.row}>
        {onHome ? (
          <button
            type="button"
            className={styles.logo}
            data-testid="logo"
            aria-label="Memory Trainer, 시작 화면으로"
            onClick={onHome}
          >
            {LOGO}
          </button>
        ) : (
          <div className={styles.logo} data-testid="logo">
            {LOGO}
          </div>
        )}
        {children}
        <div className={styles.actions}>{action}</div>
      </div>
    </header>
  )
}
