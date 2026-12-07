import { readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

const PUBLIC = new URL('../public/', import.meta.url)
const svg = readFileSync(new URL('app-icon.svg', PUBLIC))
const png = (size) => sharp(svg, { density: 300 }).resize(size, size).png().toBuffer()

writeFileSync(new URL('apple-touch-icon.png', PUBLIC), await png(180))

const SIZE = 32
const icon = await png(SIZE)
const header = Buffer.alloc(22)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(1, 4)
header.writeUInt8(SIZE, 6)
header.writeUInt8(SIZE, 7)
header.writeUInt16LE(1, 10)
header.writeUInt16LE(32, 12)
header.writeUInt32LE(icon.length, 14)
header.writeUInt32LE(header.length, 18)
writeFileSync(new URL('favicon.ico', PUBLIC), Buffer.concat([header, icon]))

console.log('public/apple-touch-icon.png (180px), public/favicon.ico (32px)')
