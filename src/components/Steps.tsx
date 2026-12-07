import styles from './Steps.module.css'

export function Steps<T extends string>({
  label,
  steps,
  current,
}: {
  label: string
  steps: readonly T[]
  current?: T
}) {
  return (
    <ol className={styles.root} aria-label={label}>
      {steps.map((step) => (
        <li key={step} className={styles.step} aria-current={step === current ? 'step' : undefined}>
          {step}
        </li>
      ))}
    </ol>
  )
}
