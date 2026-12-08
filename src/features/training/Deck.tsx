import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { MathUtils, PlaneGeometry, type Group, type Texture } from 'three'
import { cardColor } from '@/styles/cardColor'

const GAP = 0.9
const PILE_SPREAD = 0.9
const WARM = 4
const NEAR = 2
const BATCH = 2
const BATCH_MS = 60

interface DeckProps {
  ids: string[]
  cursor: number
  size: [number, number]
  textureOf: (id: string, onReady: () => void) => Texture
}

function targetFor(index: number, total: number, cursor: number, pileX: number) {
  const step = Math.min(0.09, PILE_SPREAD / Math.max(1, total - 1))
  if (index > cursor) {
    const depth = index - cursor - 1
    return { x: pileX + depth * step, z: -depth * 0.012 }
  }
  if (index < cursor) {
    const depth = cursor - 1 - index
    return { x: -pileX - depth * step, z: -depth * 0.012 }
  }
  return { x: 0, z: 0.012 }
}

function Pile({ ids, cursor, size: [w, h], textureOf }: DeckProps) {
  const root = useRef<Group>(null)
  const viewport = useThree((s) => s.viewport)
  const invalidate = useThree((s) => s.invalidate)
  const instant = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  const started = useRef(false)
  const [drawn, setDrawn] = useState(WARM)
  const plane = useMemo(() => new PlaneGeometry(w, h), [w, h])
  const blank = useMemo(() => cardColor('paper'), [])

  useEffect(() => () => plane.dispose(), [plane])

  useEffect(() => {
    invalidate()
    if (drawn >= ids.length) return
    const timer = setTimeout(() => setDrawn((n) => n + BATCH), BATCH_MS)
    return () => clearTimeout(timer)
  }, [drawn, ids.length, invalidate])
  const pileX = w + GAP

  useEffect(() => {
    invalidate()
  }, [cursor, invalidate])

  useFrame((_, rawDelta) => {
    const g = root.current
    if (!g) return
    const delta = Math.min(rawDelta, 0.05)
    let moving = false
    g.children.forEach((card, i) => {
      const t = targetFor(i, ids.length, cursor, pileX)
      if (!started.current || instant) {
        card.position.x = t.x
        card.position.z = t.z
      } else {
        card.position.x = MathUtils.damp(card.position.x, t.x, 10, delta)
        card.position.z = MathUtils.damp(card.position.z, t.z, 10, delta)
        if (Math.abs(card.position.x - t.x) > 0.001) moving = true
      }
    })
    started.current = true
    if (moving) invalidate()
  })

  const layoutW = (pileX + PILE_SPREAD) * 2 + w + 0.3
  const layoutH = h + 0.7
  const scale = Math.min(viewport.width / layoutW, viewport.height / layoutH)

  return (
    <group ref={root} scale={scale}>
      {ids.map((id, i) => (
        <mesh key={id} geometry={plane}>
          {i < drawn || Math.abs(i - cursor) <= NEAR ? (
            <meshBasicMaterial key="face" map={textureOf(id, invalidate)} toneMapped={false} />
          ) : (
            <meshBasicMaterial key="blank" color={blank} toneMapped={false} />
          )}
        </mesh>
      ))}
    </group>
  )
}

export function Deck(props: DeckProps) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ fov: 35, position: [0, 0, 8] }}
      gl={{ antialias: true, alpha: true }}
    >
      <Pile {...props} />
    </Canvas>
  )
}
