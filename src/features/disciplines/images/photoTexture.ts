import { CanvasTexture, SRGBColorSpace } from 'three'
import { cardColor } from '@/styles/cardColor'

const SIDE = 432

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
  ctx.fillStyle = cardColor('shade')
  ctx.fillRect(0, 0, SIDE, SIDE)

  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 8
  const entry: Entry = { texture, loaded: false, waiting: new Set([onReady]) }
  cache.set(src, entry)

  const img = new Image()
  const draw = () => {
    ctx.drawImage(img, 0, 0, SIDE, SIDE)
    texture.needsUpdate = true
    entry.loaded = true
    entry.waiting.forEach((fn) => fn())
    entry.waiting.clear()
  }
  img.src = src
  img.decode().then(draw, () => {})
  return texture
}
