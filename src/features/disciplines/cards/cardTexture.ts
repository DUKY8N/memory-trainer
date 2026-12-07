import { CanvasTexture, SRGBColorSpace } from 'three'
import { cardColor } from '@/styles/cardColor'
import { CARD_FONT, CARD_H, CARD_W, SUIT_BOX, cardFront } from './deck'

const SCALE = 2

const cache = new Map<string, CanvasTexture>()

export function cardFrontTexture(id: string): CanvasTexture {
  const hit = cache.get(id)
  if (hit) return hit
  const { rank, red, path, glyphs, shade } = cardFront(id)
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W * SCALE
  canvas.height = CARD_H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)

  ctx.fillStyle = cardColor('paper')
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.strokeStyle = cardColor('edge')
  ctx.lineWidth = 3
  ctx.strokeRect(1.5, 1.5, CARD_W - 3, CARD_H - 3)
  if (shade) {
    ctx.fillStyle = cardColor('shade')
    ctx.fillRect(shade.x, shade.y, shade.w, shade.h)
  }

  ctx.fillStyle = cardColor(red ? 'red' : 'black')
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const suit = new Path2D(path)
  for (const g of glyphs) {
    ctx.save()
    ctx.translate(g.x, g.y)
    if (g.flip) ctx.rotate(Math.PI)
    if (g.kind === 'rank') {
      ctx.font = `600 ${g.size}px ${CARD_FONT}`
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
  cache.set(id, texture)
  return texture
}
