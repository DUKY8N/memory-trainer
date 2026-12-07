import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs'
import sharp from 'sharp'

const CACHE = new URL('../../.photo-cache/', import.meta.url)
const SIZE = 400
const PER_TOPIC = 6
const PICSUM_COUNT = 150
const HEADERS = { 'User-Agent': 'memory-trainer-asset-script/0.1' }

const TOPICS = {
  dog: 'dog portrait',
  cat: 'cat',
  horse: 'horse',
  cow: 'cow',
  elephant: 'elephant',
  lion: 'lion',
  owl: 'owl',
  parrot: 'parrot',
  penguin: 'penguin',
  butterfly: 'butterfly',
  frog: 'frog',
  turtle: 'turtle',
  goldfish: 'goldfish',
  bee: 'bee on flower',
  squirrel: 'squirrel',
  giraffe: 'giraffe',
  zebra: 'zebra',
  flamingo: 'flamingo',
  apple: 'red apple',
  banana: 'bananas',
  strawberry: 'strawberries',
  bread: 'loaf of bread',
  pizza: 'pizza',
  coffee: 'cup of coffee',
  cake: 'birthday cake',
  egg: 'eggs',
  tomato: 'tomatoes',
  pumpkin: 'pumpkin',
  bicycle: 'bicycle',
  motorcycle: 'motorcycle',
  car: 'vintage car',
  train: 'steam locomotive',
  airplane: 'airplane',
  sailboat: 'sailboat',
  helicopter: 'helicopter',
  tractor: 'tractor',
  bus: 'double decker bus',
  balloon: 'hot air balloon',
  lighthouse: 'lighthouse',
  windmill: 'windmill',
  castle: 'castle',
  bridge: 'suspension bridge',
  skyscraper: 'skyscraper',
  tent: 'camping tent',
  barn: 'red barn',
  waterfall: 'waterfall',
  mountain: 'snowy mountain peak',
  beach: 'tropical beach',
  desert: 'sand dunes',
  sunflower: 'sunflower',
  rose: 'rose flower',
  cactus: 'cactus',
  mushroom: 'mushroom',
  rainbow: 'rainbow',
  lightning: 'lightning storm',
  volcano: 'volcano eruption',
  iceberg: 'iceberg',
  guitar: 'acoustic guitar',
  piano: 'piano keys',
  violin: 'violin',
  drum: 'drum kit',
  clock: 'wall clock',
  key: 'old key',
  umbrella: 'umbrella',
  chair: 'wooden chair',
  lamp: 'street lamp',
  book: 'open book',
  camera: 'vintage camera',
  telephone: 'rotary telephone',
  typewriter: 'typewriter',
  scissors: 'scissors',
  hammer: 'hammer tool',
  globe: 'globe',
  candle: 'candle flame',
  shoes: 'sneakers',
  hat: 'straw hat',
  teapot: 'teapot',
  chess: 'chess pieces',
  surfing: 'surfer wave',
  skiing: 'skier',
  climbing: 'rock climbing',
  soccer: 'soccer ball',
  basketball: 'basketball hoop',
  astronaut: 'astronaut',
  firefighter: 'firefighter',
  ballet: 'ballet dancer',
}

const AI_HINT =
  /\b(ai|a\.i\.)\b|generated|midjourney|dall-?e|stable diffusion|adobe express|firefly|illustration|clip ?art|drawing|vector|logo|icon/i
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: HEADERS, redirect: 'follow' })
      if (res.ok) return res
      if (res.status === 429 || res.status >= 500) await sleep(2000 * (i + 1))
      else return null
    } catch {
      await sleep(1000 * (i + 1))
    }
  }
  return null
}

async function saveSquare(res, file) {
  const buf = Buffer.from(await res.arrayBuffer())
  await sharp(buf)
    .rotate()
    .resize(SIZE, SIZE, { fit: 'cover', position: 'attention' })
    .webp({ quality: 78 })
    .toFile(file)
}

mkdirSync(CACHE, { recursive: true })
const metaFile = new URL('candidates.json', CACHE)
const meta = existsSync(metaFile) ? JSON.parse(readFileSync(metaFile, 'utf8')) : {}
const save = () => writeFileSync(metaFile, JSON.stringify(meta, null, 1))
const fileOf = (id) => new URL(`${id}.webp`, CACHE)

for (const [topic, query] of Object.entries(TOPICS)) {
  if (Object.values(meta).filter((m) => m.topic === topic).length >= PER_TOPIC) continue
  const api = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&license=cc0,pdm&category=photograph&mature=false&page_size=20`
  const res = await get(api)
  await sleep(700)
  if (!res) {
    console.warn(`조회 실패: ${topic}`)
    continue
  }
  const { results = [] } = await res.json()
  let kept = 0
  for (const r of results) {
    if (kept >= PER_TOPIC) break
    const ratio = r.width / r.height
    const text = `${r.title ?? ''} ${(r.tags ?? []).map((t) => t.name).join(' ')}`
    if (!r.width || r.width < 600 || r.height < 600 || ratio > 1.6 || ratio < 0.62) continue
    if (AI_HINT.test(text)) continue
    if (r.license !== 'cc0' && r.license !== 'pdm') continue
    const id = `ov-${r.id.slice(0, 8)}`
    if (!existsSync(fileOf(id))) {
      const img = (await get(r.thumbnail, 2)) ?? (await get(r.url, 2))
      try {
        if (!img) throw new Error('no image')
        await saveSquare(img, fileOf(id).pathname)
      } catch {
        continue
      }
      await sleep(150)
    }
    meta[id] = {
      source: 'openverse',
      topic,
      title: r.title ?? topic,
      creator: r.creator ?? '',
      license: r.license === 'cc0' ? 'CC0 1.0' : 'Public Domain Mark 1.0',
      page: r.foreign_landing_url,
      provider: r.source,
    }
    kept++
  }
  save()
  console.log(`${topic}: ${kept}`)
}

const list = []
for (let page = 1; page <= 10; page++) {
  const res = await get(`https://picsum.photos/v2/list?page=${page}&limit=100`)
  if (!res) break
  const items = await res.json()
  if (items.length === 0) break
  list.push(...items)
}
const step = Math.max(1, Math.floor(list.length / PICSUM_COUNT))
let picsum = 0
for (let i = 0; i < list.length && picsum < PICSUM_COUNT; i += step) {
  const p = list[i]
  const id = `ps-${p.id}`
  if (!existsSync(fileOf(id))) {
    const img = await get(`https://picsum.photos/id/${p.id}/${SIZE}/${SIZE}.webp`)
    if (!img) continue
    writeFileSync(fileOf(id), Buffer.from(await img.arrayBuffer()))
  }
  meta[id] = {
    source: 'picsum',
    topic: id,
    title: `Photo by ${p.author}`,
    creator: p.author,
    license: 'Unsplash License',
    page: p.url,
    provider: 'unsplash',
  }
  picsum++
}
save()
console.log(`picsum: ${picsum} / 목록 ${list.length}`)
console.log(`후보 합계: ${Object.keys(meta).length}`)
