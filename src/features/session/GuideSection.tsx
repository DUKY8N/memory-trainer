import type { ReactNode } from 'react'
import { Group } from '@/components/Group'
import styles from './GuideSection.module.css'

export function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Group title={title}>
      <div className={styles.root}>{children}</div>
    </Group>
  )
}
