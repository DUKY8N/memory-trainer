import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const root = new URL('../../', import.meta.url)
const CACHE = new URL('.photo-cache/', root)
const meta = JSON.parse(readFileSync(new URL('candidates.json', CACHE), 'utf8'))
const selected = JSON.parse(readFileSync(new URL('./selected.json', import.meta.url), 'utf8'))

const out = new URL('public/photos/', root)
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })

const photos = []
for (const id of selected) {
  const m = meta[id]
  const src = new URL(`${id}.webp`, CACHE)
  if (!m || !existsSync(src)) {
    console.warn(`건너뜀 (후보에 없음): ${id}`)
    continue
  }
  copyFileSync(src, new URL(`${id}.webp`, out))
  photos.push({ id, ...m })
}
photos.sort((a, b) => a.id.localeCompare(b.id))

writeFileSync(
  new URL('src/features/disciplines/images/photos.json', root),
  JSON.stringify(photos.map(({ id, topic, title }) => ({ id, topic, title }))),
)

const decode = (s) =>
  s
    .replace(/%u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/%([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
const cell = (v) => {
  const s = decode(String(v ?? ''))
    .replace(/\s+/g, ' ')
    .trim()
  return /[",]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
writeFileSync(
  new URL('credits.csv', out),
  [
    'id,title,creator,license,source',
    ...photos.map((p) => [p.id, p.title, p.creator, p.license, p.page].map(cell).join(',')),
  ].join('\n') + '\n',
)

const count = (s) => photos.filter((p) => p.source === s).length
console.log(
  `사진 ${photos.length}장 (openverse ${count('openverse')}, picsum ${count('picsum')}), 주제 ${new Set(photos.map((p) => p.topic)).size}개`,
)
