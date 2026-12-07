import { CanvasTexture, SRGBColorSpace } from 'three'
import { cardColor } from '@/styles/cardColor'

const PHOTO = 400
const FRAME = 16
const SIDE = PHOTO + FRAME * 2

interface Entry {
  texture: CanvasTexture
  loaded: boolean
  waiting: Set<() => void>
}

const cache = new Map<string, Entry>()

export function photoTexture(src: string, onReady: () => void): CanvasTexture {
  const hit = cache.get(src)
  if (hit) {
    if (!hit.loaded) hit.waiting.add(onReady)
    return hit.texture
  }

  const canvas = document.createElement('canvas')
  canvas.width = SIDE
  canvas.height = SIDE
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = cardColor('paper')
  ctx.fillRect(0, 0, SIDE, SIDE)
  ctx.strokeStyle = cardColor('edge')
  ctx.lineWidth = 3
  ctx.strokeRect(1.5, 1.5, SIDE - 3, SIDE - 3)
  ctx.fillStyle = cardColor('shade')
  ctx.fillRect(FRAME, FRAME, PHOTO, PHOTO)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  const entry: Entry = { texture, loaded: false, waiting: new Set([onReady]) }
  cache.set(src, entry)

  const img = new Image()
  img.onload = () => {
    ctx.drawImage(img, FRAME, FRAME, PHOTO, PHOTO)
    texture.needsUpdate = true
    entry.loaded = true
    entry.waiting.forEach((fn) => fn())
    entry.waiting.clear()
  }
  img.src = src
  return texture
}
