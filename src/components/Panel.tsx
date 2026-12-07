import type { ReactNode } from 'react'
import { cx } from '@/utils/cx'
import styles from './Panel.module.css'

export interface Pair {
  label: string
  value: ReactNode
  tone?: 'record' | 'none'
}

export function Panel({
  kicker,
  title,
  titleAs: Title = 'h2',
  pairs,
  wide,
  children,
}: {
  kicker: string
  title: ReactNode
  titleAs?: 'h2' | 'div'
  pairs?: Pair[]
  wide?: boolean
  children: ReactNode
}) {
  return (
    <section className={cx(styles.root, wide && styles.wide)} data-testid="panel">
      <div className={styles.info}>
        <div>
          <span className={styles.kicker}>{kicker}</span>
          <Title className={styles.title} data-testid="panel-title">
            {title}
          </Title>
        </div>
        {pairs && (
          <dl className={styles.pairs}>
            {pairs.map((pair) => (
              <div className={styles.pair} key={pair.label}>
                <dt>{pair.label}</dt>
                <dd data-tone={pair.tone}>{pair.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
      <div className={styles.actions}>{children}</div>
    </section>
  )
}
