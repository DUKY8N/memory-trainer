import type { ReactNode } from 'react'
import styles from './Screen.module.css'

export function Screen({
  name,
  header,
  title,
  intro,
  aside,
  children,
}: {
  name: string
  header: ReactNode
  title: string
  intro?: string
  aside?: ReactNode
  children?: ReactNode
}) {
  const titleBlock = (
    <div className={styles.heading}>
      <h1 className={styles.title}>{title}</h1>
      {intro && <p>{intro}</p>}
    </div>
  )
  return (
    <>
      {header}
      <main className={styles.root} data-screen={name}>
        {aside ? (
          <div className={styles.headingRow}>
            {titleBlock}
            <div className={styles.aside}>{aside}</div>
          </div>
        ) : (
          titleBlock
        )}
        {children}
      </main>
    </>
  )
}
