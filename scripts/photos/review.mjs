import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const CACHE = new URL('../../.photo-cache/', import.meta.url)
const meta = JSON.parse(readFileSync(new URL('candidates.json', CACHE), 'utf8'))
const selectedFile = new URL('./selected.json', import.meta.url)
const selected = new Set(
  existsSync(selectedFile) ? JSON.parse(readFileSync(selectedFile, 'utf8')) : Object.keys(meta),
)

const groups = new Map()
for (const [id, m] of Object.entries(meta)) {
  if (!existsSync(new URL(`${id}.webp`, CACHE))) continue
  const key = m.source === 'picsum' ? 'picsum' : m.topic
  groups.set(key, [...(groups.get(key) ?? []), id])
}
writeFileSync(new URL('order.json', CACHE), JSON.stringify(Object.fromEntries(groups), null, 1))

const cell = (id, i) =>
  `<figure data-id="${id}" class="${selected.has(id) ? 'on' : ''}" title="${id} — ${meta[id].title.replace(/"/g, '&quot;')}"><img src="${id}.webp" loading="lazy"><figcaption>${i + 1}</figcaption></figure>`
const topics = [...groups].filter(([k]) => k !== 'picsum')
const html = `<!doctype html><meta charset="utf-8"><title>사진 검수</title>
<style>
body{margin:12px;font:12px system-ui;background:#222;color:#ddd}
.topics{display:grid;grid-template-columns:repeat(auto-fill,minmax(600px,1fr));gap:6px 16px}
.row{display:flex;align-items:center;gap:4px}.row b{width:74px;overflow:hidden;text-overflow:ellipsis}
.grid{display:flex;flex-wrap:wrap;gap:4px;margin-top:16px}
figure{position:relative;margin:0;cursor:pointer;opacity:.25;outline:2px solid transparent}
figure.on{opacity:1}figure img{display:block;width:84px;height:84px}
figcaption{position:absolute;left:0;top:0;padding:0 4px;background:#000c;color:#fff;font-size:11px}
textarea{width:100%;height:120px;margin-top:16px}
</style>
<div class="topics">${topics.map(([t, ids]) => `<div class="row"><b>${t}</b>${ids.map(cell).join('')}</div>`).join('')}</div>
<h3>picsum</h3><div class="grid">${(groups.get('picsum') ?? []).map(cell).join('')}</div>
<p>선택 <span id="n"></span>장 — 아래 내용을 scripts/photos/selected.json 에 저장</p><textarea id="out" readonly></textarea>
<script>
const sync=()=>{const ids=[...document.querySelectorAll('figure.on')].map(f=>f.dataset.id);out.value=JSON.stringify(ids);n.textContent=ids.length}
document.addEventListener('click',e=>{const f=e.target.closest('figure');if(f){f.classList.toggle('on');sync()}});sync()
</script>`
writeFileSync(new URL('review.html', CACHE), html)
console.log(
  `주제 ${topics.length}개, 후보 ${[...groups.values()].flat().length}장 → .photo-cache/review.html`,
)
