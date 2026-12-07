import { CanvasTexture, SRGBColorSpace } from 'three'
import { cardColor } from '@/styles/cardColor'
import { CARD_FONT, CARD_H, CARD_TRACKING, CARD_W, CARD_WEIGHT, SUIT_BOX, cardFront } from './deck'

const SCALE = 2
const EDGE = 2

const cache = new Map<string, CanvasTexture>()

export function cardFrontTexture(id: string): CanvasTexture {
  const edge = cardColor('edge')
  const key = `${id} ${edge}`
  const hit = cache.get(key)
  if (hit) return hit
  const { rank, red, path, glyphs, frame } = cardFront(id)
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W * SCALE
  canvas.height = CARD_H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)

  ctx.fillStyle = cardColor('paper')
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.strokeStyle = edge
  ctx.lineWidth = EDGE
  ctx.strokeRect(EDGE / 2, EDGE / 2, CARD_W - EDGE, CARD_H - EDGE)
  const ink = cardColor(red ? 'red' : 'black')
  if (frame) {
    ctx.strokeStyle = ink
    ctx.strokeRect(frame.x + EDGE / 2, frame.y + EDGE / 2, frame.w - EDGE, frame.h - EDGE)
  }

  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const suit = new Path2D(path)
  for (const g of glyphs) {
    ctx.save()
    ctx.translate(g.x, g.y)
    if (g.flip) ctx.rotate(Math.PI)
    if (g.kind === 'rank') {
      ctx.font = `${CARD_WEIGHT} ${g.size}px ${CARD_FONT}`
      ctx.letterSpacing = `${g.size * CARD_TRACKING}px`
      ctx.fillText(rank, 0, 0)
    } else {
      ctx.scale(g.size / SUIT_BOX, g.size / SUIT_BOX)
      ctx.translate(-SUIT_BOX / 2, -SUIT_BOX / 2)
      ctx.fill(suit)
    }
    ctx.restore()
  }

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  cache.set(key, texture)
  return texture
}
