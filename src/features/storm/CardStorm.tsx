import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import { PlaneGeometry, type Group } from 'three'
import { cardFrontTexture } from '@/features/disciplines/cards/cardTexture'
import { CARD_H, CARD_W, DECK } from '@/features/disciplines/cards/deck'
import { cardColor } from '@/styles/cardColor'
import { createRng, randomSeed, shuffle } from '@/utils/rng'
import styles from './CardStorm.module.css'

const CAMERA_Z = 8
const HEIGHT = 0.6
const WIDTH = (HEIGHT * CARD_W) / CARD_H
const SPREAD = 1.1
const NEAR = 1.5
const FAR = -3
const WAIT = 2
const EXTRA = 13
const EXTRA_WAIT = 0.4
const MAX_CARDS = 312
const SPEED_MIN = 4
const SPEED_MAX = 6.5
const SPIN = 3
const SWAY = 0.25
const WARM = 8
const BATCH = 4
const BATCH_MS = 60

const seconds = () => performance.now() / 1000
let serial = 0

function deal(count: number, from: number, span: number) {
  const rng = createRng(randomSeed())
  const between = (min: number, max: number) => min + rng() * (max - min)
  return shuffle(DECK, rng)
    .slice(0, count)
    .map((id) => ({
      key: serial++,
      id,
      u: between(-SPREAD / 2, SPREAD / 2),
      z: between(FAR, NEAR),
      wait: from + between(0, span),
      speed: between(SPEED_MIN, SPEED_MAX),
      turn: [between(0, 6), between(0, 6), between(0, 6)],
      spin: [between(-SPIN, SPIN), between(-SPIN, SPIN), between(-SPIN, SPIN)],
      swayRate: between(0.8, 1.8),
      order: Infinity,
      done: false,
    }))
    .sort((a, b) => a.wait - b.wait)
}

function open() {
  const cards = deal(DECK.length, 0, WAIT)
  cards.forEach((c, i) => {
    c.order = i
  })
  return cards
}

function Cards({ bursts, onDone }: { bursts: number; onDone: () => void }) {
  const root = useRef<Group>(null)
  const began = useRef(0)
  const viewport = useThree((s) => s.viewport)
  const [cards, setCards] = useState(open)
  const dealt = useRef(bursts)
  const plane = useMemo(() => new PlaneGeometry(WIDTH, HEIGHT), [])
  const blank = useMemo(() => cardColor('paper'), [])
  const back = useMemo(() => cardColor('edge'), [])
  const [drawn, setDrawn] = useState(WARM)

  useEffect(() => () => plane.dispose(), [plane])

  useEffect(() => {
    if (drawn >= DECK.length) return
    const timer = setTimeout(() => setDrawn((n) => n + BATCH), BATCH_MS)
    return () => clearTimeout(timer)
  }, [drawn])

  useEffect(() => {
    if (bursts <= dealt.current) return
    dealt.current = bursts
    const from = began.current ? seconds() - began.current : 0
    setCards((prev) => {
      const live = prev.filter((c) => !c.done)
      return [...live, ...deal(Math.min(EXTRA, MAX_CARDS - live.length), from, EXTRA_WAIT)]
    })
  }, [bursts])

  useFrame(() => {
    const g = root.current
    if (!g) return
    began.current ||= seconds()
    const t = seconds() - began.current
    let falling = false
    g.children.forEach((card, i) => {
      const c = cards[i]
      if (!c) return
      const since = t - c.wait
      const depth = (CAMERA_Z - c.z) / CAMERA_Z
      const top = (viewport.height / 2) * depth + HEIGHT
      const y = top - since * c.speed
      c.done = y <= -top
      card.visible = since > 0 && !c.done
      if (!c.done) falling = true
      if (!card.visible) return
      card.position.set(c.u * viewport.width * depth + Math.sin(since * c.swayRate) * SWAY, y, c.z)
      card.rotation.set(
        c.turn[0] + since * c.spin[0],
        c.turn[1] + since * c.spin[1],
        c.turn[2] + since * c.spin[2],
      )
    })
    if (!falling) onDone()
  })

  return (
    <group ref={root}>
      {cards.map((c) => (
        <group key={c.key} visible={false}>
          <mesh geometry={plane}>
            {c.order >= DECK.length || c.order < drawn ? (
              <meshBasicMaterial key="face" map={cardFrontTexture(c.id)} toneMapped={false} />
            ) : (
              <meshBasicMaterial key="blank" color={blank} toneMapped={false} />
            )}
          </mesh>
          <mesh geometry={plane} rotation-y={Math.PI}>
            <meshBasicMaterial color={back} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export default function CardStorm({ bursts, onDone }: { bursts: number; onDone: () => void }) {
  return (
    <div className={styles.root} data-testid="storm" aria-hidden="true">
      <Canvas
        style={{ pointerEvents: 'none' }}
        dpr={[1, 2]}
        camera={{ fov: 35, position: [0, 0, CAMERA_Z] }}
        gl={{ antialias: true, alpha: true }}
      >
        <Cards bursts={bursts} onDone={onDone} />
      </Canvas>
    </div>
  )
}
