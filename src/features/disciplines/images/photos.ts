import photoData from './photos.json'

interface Photo {
  id: string
  topic: string
  title: string
}

export const PHOTOS = photoData as Photo[]

const byId = new Map(PHOTOS.map((p) => [p.id, p]))

export const srcOf = (id: string) => `${import.meta.env.BASE_URL}photos/${id}.webp`
export const titleOf = (id: string) => byId.get(id)?.title ?? id
