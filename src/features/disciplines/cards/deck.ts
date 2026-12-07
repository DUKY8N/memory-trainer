const SUITS = ['S', 'H', 'D', 'C'] as const
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const

type Suit = (typeof SUITS)[number]

export const DECK: readonly string[] = SUITS.flatMap((s) => RANKS.map((r) => `${r}${s}`))

export const SUIT_BOX = 24
const SUIT_PATH: Record<Suit, string> = {
  S: 'M12 2C19 8 22 11.5 22 15A5.2 5.2 0 0 1 12 16.5A5.2 5.2 0 0 1 2 15C2 11.5 5 8 12 2ZM12 13C12 18 13.5 20.5 15.5 22H8.5C10.5 20.5 12 18 12 13Z',
  H: 'M12 21.5C5 15.5 2 12 2 8.5A5.2 5.2 0 0 1 12 7A5.2 5.2 0 0 1 22 8.5C22 12 19 15.5 12 21.5Z',
  D: 'M12 1.5L21 12L12 22.5L3 12Z',
  C: 'M7.4 7a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0ZM2 14a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0ZM12.8 14a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0ZM9 11.6a3 3 0 1 0 6 0a3 3 0 1 0 -6 0ZM11 12C11 17 10.5 20.5 8.5 22H15.5C13.5 20.5 13 17 13 12Z',
}

const SUIT_NAME: Record<Suit, string> = { S: '스페이드', H: '하트', D: '다이아몬드', C: '클로버' }

export function parseCard(id: string) {
  const suit = id.slice(-1) as Suit
  const rank = id.slice(0, -1)
  return {
    rank,
    suit,
    red: suit === 'H' || suit === 'D',
    path: SUIT_PATH[suit],
    label: `${SUIT_NAME[suit]} ${rank}`,
  }
}

export const CARD_W = 250
export const CARD_H = 350
export const CARD_FONT = "Inter, 'Noto Sans KR Variable', sans-serif"
export const CARD_WEIGHT = 500
export const CARD_TRACKING = -0.04

const L = 78
const C = CARD_W / 2
const R = 172
const TOP = 72
const MID = CARD_H / 2
const BOT = 278

const pairs = (ys: number[]): [number, number][] =>
  ys.flatMap(
    (y) =>
      [
        [L, y],
        [R, y],
      ] as [number, number][],
  )

const PIPS: Record<string, [number, number][]> = {
  '2': [
    [C, TOP],
    [C, BOT],
  ],
  '3': [
    [C, TOP],
    [C, MID],
    [C, BOT],
  ],
  '4': pairs([TOP, BOT]),
  '5': [...pairs([TOP, BOT]), [C, MID]],
  '6': pairs([TOP, MID, BOT]),
  '7': [...pairs([TOP, MID, BOT]), [C, 123]],
  '8': [...pairs([TOP, MID, BOT]), [C, 123], [C, 227]],
  '9': [...pairs([72, 141, 209, 278]), [C, MID]],
  '10': [...pairs([72, 141, 209, 278]), [C, 106], [C, 244]],
}

export interface Glyph {
  kind: 'rank' | 'suit'
  x: number
  y: number
  size: number
  flip?: boolean
}

export function cardFront(id: string) {
  const card = parseCard(id)
  const { rank } = card
  const glyphs: Glyph[] = []
  for (const flip of [false, true]) {
    const at = (x: number, y: number) => (flip ? { x: CARD_W - x, y: CARD_H - y, flip } : { x, y })
    glyphs.push(
      { kind: 'rank', size: rank.length > 1 ? 32 : 38, ...at(rank.length > 1 ? 29 : 27, 40) },
      { kind: 'suit', size: 24, ...at(27, 74) },
    )
  }

  const pips = PIPS[rank]
  if (pips) for (const [x, y] of pips) glyphs.push({ kind: 'suit', x, y, size: 46, flip: y > MID })
  else if (rank === 'A') glyphs.push({ kind: 'suit', x: C, y: MID, size: 110 })
  else
    glyphs.push({ kind: 'rank', x: C, y: 150, size: 96 }, { kind: 'suit', x: C, y: 232, size: 56 })

  return { ...card, glyphs, frame: pips || rank === 'A' ? null : { x: 62, y: 58, w: 126, h: 234 } }
}
