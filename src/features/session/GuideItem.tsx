import type { ReactNode } from 'react'
import styles from './GuideItem.module.css'

export type Row = [string, string]

export function GuideItem({
  title,
  rows,
  children,
  note,
}: {
  title: string
  rows?: Row[]
  children?: ReactNode
  note?: string
}) {
  return (
    <div className={styles.root}>
      <h3>{title}</h3>
      <div className={styles.rows}>
        {children}
        {rows?.map(([key, desc]) => (
          <div className={styles.row} key={key}>
            <span>{key}</span>
            <span>{desc}</span>
          </div>
        ))}
        {note && <p className="note">{note}</p>}
      </div>
    </div>
  )
}
