import { CARD_FONT, CARD_H, CARD_W, SUIT_BOX, cardFront } from './deck'
import styles from './PlayingCard.module.css'

export function PlayingCard({ id }: { id: string }) {
  const { rank, red, path, label, glyphs, shade } = cardFront(id)
  return (
    <svg
      className={styles.root}
      viewBox={`0 0 ${CARD_W} ${CARD_H}`}
      role="img"
      aria-label={label}
      fill={`var(--mt-card-${red ? 'red' : 'black'})`}
      fontFamily={CARD_FONT}
      fontWeight="600"
      textAnchor="middle"
      dominantBaseline="central"
    >
      <rect width={CARD_W} height={CARD_H} fill="var(--mt-card-paper)" />
      {shade && (
        <rect
          x={shade.x}
          y={shade.y}
          width={shade.w}
          height={shade.h}
          fill="var(--mt-card-shade)"
        />
      )}
      {glyphs.map((g, i) => {
        const place = `translate(${g.x} ${g.y})${g.flip ? ' rotate(180)' : ''}`
        return g.kind === 'rank' ? (
          <text key={i} transform={place} fontSize={g.size}>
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
