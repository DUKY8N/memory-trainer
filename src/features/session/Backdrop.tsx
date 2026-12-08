import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Color, MathUtils, type Group, type MeshBasicMaterial } from 'three'
import { gridFor } from '@/lib/grid'
import { cssToken } from '@/styles/token'
import type { BackdropMode, BackdropView } from './backdropStage'

const GAP = 0.08
const TILT = -0.42
const FILL_W = 0.86
const FILL_H = 0.7
const MAX_TILE = 0.24
const WAVE_REST = 4
const WAVE_DELAY = 1.5
const WAVE_HOLD = 0.55
const WAVE_STEP = 0.28
const HOVER_HOLD = 0.9
const GRADE_DELAY = 0.5
const GRADE_STEP = 0.07
const GRADE_SPAN = 2.2
const POP = 0.5
const POP_HOLD = 0.18
const SHEEN_DELAY = 0.7
const SHEEN_STEP = 0.05
const SHEEN_ROW = 0.4
const SHEEN_SPAN = 0.5
const SHEEN_GAP = 1
const SHEEN_PASSES = 2
const SHEEN_GAIN = 0.9

const seconds = () => performance.now() / 1000
const bump = (p: number) => (p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI))

interface Colors {
  face: string
  ink: string
  solved: string
}

const readColors = (): Colors => ({
  face: cssToken('paper-face'),
  ink: cssToken('ink'),
  solved: cssToken('solved'),
})

function useColors(): Colors {
  const [colors, setColors] = useState(readColors)
  useEffect(() => {
    const observer = new MutationObserver(() => setColors(readColors()))
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })
    return () => observer.disconnect()
  }, [])
  return colors
}

function Tiles({
  count,
  aspect,
  fixedCols,
  room,
  mode,
  back,
  right,
  face,
  instant,
}: {
  count: number
  aspect: number
  fixedCols?: number
  room?: number
  mode: BackdropMode
  back: string
  right: string
  face: string
  instant: boolean
}) {
  const root = useRef<Group>(null)
  const hovered = useRef<number[]>([])
  const backs = useRef<(MeshBasicMaterial | null)[]>([])
  const rightColor = useMemo(() => new Color(right), [right])
  const began = useRef(0)
  const viewport = useThree((s) => s.viewport)
  const invalidate = useThree((s) => s.invalidate)
  const canvasHeight = useThree((s) => s.size.height)
  const height = viewport.height * (room ? Math.min(1, room / canvasHeight) : 1)
  const auto = gridFor(count, aspect, viewport.width / height)
  const cols = fixedCols ?? auto.cols
  const rows = Math.ceil(count / cols)
  const stepX = aspect + GAP
  const stepY = 1 + GAP
  const scale = Math.min(
    (viewport.width * FILL_W) / (cols * stepX - GAP),
    (height * FILL_H) / (rows * stepY - GAP),
    height * MAX_TILE,
  )

  useLayoutEffect(() => {
    began.current = seconds()
  }, [mode])

  useEffect(() => {
    invalidate()
  }, [count, aspect, mode, back, right, face, cols, scale, invalidate])

  useFrame((_, rawDelta) => {
    const g = root.current
    if (!g) return
    const delta = Math.min(rawDelta, 0.05)
    const now = seconds()
    g.scale.setScalar(
      instant || !g.userData.sized ? scale : MathUtils.damp(g.scale.x, scale, 8, delta),
    )
    g.userData.sized = true
    const since = now - began.current
    const period = (cols + rows) * WAVE_STEP + WAVE_REST
    const gradeStep = Math.min(GRADE_STEP, GRADE_SPAN / count)
    const sheenAt = GRADE_DELAY + count * gradeStep + SHEEN_DELAY
    const passedSec =
      mode.kind === 'countdown' ? Math.floor((performance.now() - mode.startedAt) / 1000) : 0

    g.children.forEach((tile, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const x = (col - (cols - 1) / 2) * stepX
      const y = ((rows - 1) / 2 - row) * stepY
      let flipped = false
      let pop = 0
      if (mode.kind === 'countdown') {
        flipped = i < passedSec
      } else if (mode.kind === 'result') {
        const at = GRADE_DELAY + i * gradeStep
        flipped = mode.marks[i] !== 'empty' && (instant || since > at)
        if (!instant && since > at && since - at < POP_HOLD) pop = POP
        const lit = backs.current[i]
        if (lit && !instant && mode.passed && mode.marks[i] === 'correct') {
          const local = since - sheenAt - (col + row * SHEEN_ROW) * SHEEN_STEP
          let glow = 0
          for (let p = 0; p < SHEEN_PASSES; p++) glow += bump((local - p * SHEEN_GAP) / SHEEN_SPAN)
          lit.color.copy(rightColor).multiplyScalar(1 + glow * SHEEN_GAIN)
        }
      } else if (instant) {
        flipped = (col + row * 2) % 5 === 0
      } else {
        const wave =
          MathUtils.euclideanModulo(now - WAVE_DELAY - (col + row) * WAVE_STEP, period) < WAVE_HOLD
        flipped = wave || now - (hovered.current[i] ?? -Infinity) < HOVER_HOLD
      }
      const turn = flipped ? Math.PI : 0
      if (instant || !tile.userData.placed) {
        tile.position.set(x, y, 0)
        tile.rotation.y = instant ? turn : 0
        tile.userData.placed = true
      } else {
        tile.position.x = MathUtils.damp(tile.position.x, x, 8, delta)
        tile.position.y = MathUtils.damp(tile.position.y, y, 8, delta)
        tile.position.z = MathUtils.damp(tile.position.z, pop, 14, delta)
        tile.rotation.y = MathUtils.damp(tile.rotation.y, turn, 6, delta)
      }
    })
  })

  const indexes = useMemo(() => Array.from({ length: count }, (_, i) => i), [count])

  return (
    <group rotation-x={TILT}>
      <group ref={root}>
        {indexes.map((i) => (
          <group
            key={i}
            onPointerOver={() => {
              hovered.current[i] = seconds()
            }}
          >
            <mesh>
              <planeGeometry args={[aspect, 1]} />
              <meshBasicMaterial color={face} toneMapped={false} />
            </mesh>
            <mesh rotation-y={Math.PI}>
              <planeGeometry args={[aspect, 1]} />
              <meshBasicMaterial
                ref={(m) => {
                  backs.current[i] = m
                }}
                color={mode.kind === 'result' && mode.marks[i] === 'correct' ? right : back}
                toneMapped={false}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export default function Backdrop({
  count,
  aspect,
  cols,
  room,
  mode,
  active,
}: BackdropView & { active: boolean }) {
  const colors = useColors()
  const instant = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])
  return (
    <Canvas
      frameloop={!active ? 'never' : instant && mode.kind !== 'countdown' ? 'demand' : 'always'}
      dpr={[1, 2]}
      camera={{ fov: 35, position: [0, 0, 8] }}
      gl={{ antialias: true, alpha: true }}
    >
      <Tiles
        count={count}
        aspect={aspect}
        fixedCols={cols}
        room={room}
        mode={mode}
        face={colors.face}
        back={mode.kind === 'idle' && mode.solved ? colors.solved : colors.ink}
        right={colors.solved}
        instant={instant}
      />
    </Canvas>
  )
}
