import type { ReactNode } from 'react'
import styles from './Group.module.css'

export function Group({
  title,
  action,
  children,
}: {
  title: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className={styles.root}>
      <h2 className={styles.title}>
        {title}
        {action}
      </h2>
      {children}
    </section>
  )
}
