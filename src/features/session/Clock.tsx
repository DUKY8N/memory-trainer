import styles from './Clock.module.css'

export function Clock({ text, urgent }: { text: string; urgent: boolean }) {
  return (
    <span className={styles.root} role="timer" data-urgent={urgent || undefined}>
      {text}
    </span>
  )
}
