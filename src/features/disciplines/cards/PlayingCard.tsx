import { CARD_FONT, CARD_H, CARD_TRACKING, CARD_W, CARD_WEIGHT, SUIT_BOX, cardFront } from './deck'
import styles from './PlayingCard.module.css'

export function PlayingCard({ id }: { id: string }) {
  const { rank, red, path, label, glyphs, frame } = cardFront(id)
  return (
    <svg
      className={styles.root}
      viewBox={`0 0 ${CARD_W} ${CARD_H}`}
      role="img"
      aria-label={label}
      fill={`var(--mt-card-${red ? 'red' : 'black'})`}
      fontFamily={CARD_FONT}
      fontWeight={CARD_WEIGHT}
      textAnchor="middle"
      dominantBaseline="central"
    >
      <rect width={CARD_W} height={CARD_H} fill="var(--mt-card-paper)" />
      {frame && (
        <rect
          x={frame.x + 1}
          y={frame.y + 1}
          width={frame.w - 2}
          height={frame.h - 2}
          fill="none"
          stroke={`var(--mt-card-${red ? 'red' : 'black'})`}
          strokeWidth="2"
        />
      )}
      {glyphs.map((g, i) => {
        const place = `translate(${g.x} ${g.y})${g.flip ? ' rotate(180)' : ''}`
        return g.kind === 'rank' ? (
          <text key={i} transform={place} fontSize={g.size} letterSpacing={g.size * CARD_TRACKING}>
            {rank}
          </text>
        ) : (
          <path
            key={i}
            d={path}
            transform={`${place} scale(${g.size / SUIT_BOX}) translate(${-SUIT_BOX / 2} ${-SUIT_BOX / 2})`}
          />
        )
      })}
    </svg>
  )
}
