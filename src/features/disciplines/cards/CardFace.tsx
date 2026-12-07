import { cx } from '@/utils/cx'
import styles from './CardFace.module.css'
import { SUIT_BOX, parseCard } from './deck'

export function CardFace({ id }: { id: string }) {
  const { rank, red, path, label } = parseCard(id)
  return (
    <span
      className={cx(styles.root, red && styles.red, rank.length > 1 && styles.tight)}
      role="img"
      aria-label={label}
    >
      <b>{rank}</b>
      <svg viewBox={`0 0 ${SUIT_BOX} ${SUIT_BOX}`} aria-hidden="true">
        <path d={path} fill="currentColor" />
      </svg>
    </span>
  )
}
