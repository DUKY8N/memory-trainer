import type { ReactNode } from 'react'
import styles from './Field.module.css'

export function Field({
  label,
  htmlFor,
  as: Tag = 'div',
  children,
}: {
  label: ReactNode
  htmlFor: string
  as?: 'div' | 'li'
  children: ReactNode
}) {
  return (
    <Tag className={styles.root}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
    </Tag>
  )
}
