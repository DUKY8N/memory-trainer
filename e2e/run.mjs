import { spawn } from 'node:child_process'
import puppeteer from 'puppeteer-core'

const PORT = 4173
const BASE = `http://localhost:${PORT}/`
const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const STORE = 'memory-trainer:progress'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const server = spawn('pnpm', ['exec', 'vite', 'preview', '--port', String(PORT), '--strictPort'], {
  stdio: 'ignore',
})
for (let i = 0; ; i++) {
  if (
    await fetch(BASE).then(
      (r) => r.ok,
      () => false,
    )
  )
    break
  if (i > 50)
    throw new Error('미리보기 서버가 뜨지 않았습니다. pnpm build 를 먼저 했는지 확인하세요.')
  await sleep(200)
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--enable-unsafe-swiftshader'],
})
const failures = []
let page

const check = (name, ok, detail = '') => {
  console.log(`${ok ? '  ✓' : '  ✗'} ${name}${ok ? '' : `  → ${detail}`}`)
  if (!ok) failures.push(name)
}

async function open(progress, viewport = { width: 1280, height: 860 }) {
  if (page) await page.close()
  page = await browser.newPage()
  await page.setViewport(viewport)
  page.problems = []
  page.external = []
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && page.problems.push(m.text()))
  page.on('pageerror', (e) => page.problems.push(e.message))
  page.on('requestfailed', (r) => page.problems.push(`요청 실패: ${r.url()}`))
  page.on(
    'request',
    (r) =>
      !/^(data:|blob:)/.test(r.url()) && !r.url().startsWith(BASE) && page.external.push(r.url()),
  )
  await page.goto(BASE)
  await page.evaluate(
    (key, value) => (value ? localStorage.setItem(key, value) : localStorage.clear()),
    STORE,
    progress ? JSON.stringify({ version: 2, ...progress }) : null,
  )
  await page.reload()
  await page.waitForSelector('[data-screen=setup]')
}

const text = (sel) => page.$eval(sel, (e) => e.innerText.replace(/\s+/g, ' ').trim())
const key = async (k, n = 1) => {
  for (let i = 0; i < n; i++) await page.keyboard.press(k)
}
async function click(label) {
  const ok = await page.evaluate((label) => {
    const el = [...document.querySelectorAll('button')].find((e) => e.textContent.trim() === label)
    if (!el) return false
    el.click()
    return true
  }, label)
  if (!ok) throw new Error(`버튼 없음: ${label}`)
}
async function tab(name) {
  await click(name)
  await page.waitForFunction(
    (n) =>
      document.querySelector('nav [aria-current]')?.innerText.trim() === n &&
      document.querySelector('[data-screen=setup]'),
    {},
    name,
  )
  await sleep(200)
}
async function begin(label = '시작') {
  await click(label)
  await page.waitForSelector('[data-screen=prepare]')
  await click('건너뛰기')
  await page.waitForSelector('[data-screen=run]')
  await sleep(250)
}
const step = () => text('[aria-current=step]')
const grade = async () => {
  await click('채점하기')
  await page.waitForSelector('[data-screen=result]')
  return {
    score: await text('[data-testid=panel-title]'),
    meta: await text('[data-testid=panel]'),
    next: await page.evaluate(() =>
      [...document.querySelectorAll('button')].some((b) => b.textContent.trim() === '다음 레벨'),
    ),
  }
}
const levels = () =>
  page.evaluate(() => {
    const cells = [...document.querySelectorAll('[data-testid=level]')]
    return {
      open: cells.filter((c) => !c.disabled).length,
      cleared: cells.filter((c) => c.querySelector('svg')).length,
      selected: cells.findIndex((c) => c.getAttribute('aria-pressed') === 'true') + 1,
    }
  })
const stored = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), STORE)
const memoEntries = () =>
  page.$$eval('[data-testid=memo-item]', (els) => els.map((e) => e.lastChild.textContent))
const deckCurrent = () => page.$eval('[data-testid=deck]', (e) => e.dataset.current)
const slotKeys = () =>
  page.$$eval('[data-testid=slot]', (els) => els.map((b) => b.dataset.key ?? '').join('|'))
const place = (id) =>
  page.evaluate(
    (id) => document.querySelector(`[data-testid=pool-item][data-key="${id}"]`).click(),
    id,
  )
const cell = (i) =>
  page.evaluate((i) => document.querySelectorAll('[data-testid=num-cell]')[i].click(), i)
const cells = () =>
  page.$$eval('[data-testid=num-cell]', (els) => els.map((e) => e.textContent || '_').join(''))
const overflow = () => page.evaluate(() => document.documentElement.scrollWidth > innerWidth)
const clean = (name) => {
  check(`${name}: 콘솔 오류 없음`, page.problems.length === 0, page.problems.join(' / '))
  check(`${name}: 외부 요청 없음`, page.external.length === 0, page.external.join(' '))
}

async function section(name, fn) {
  console.log(name)
  try {
    await fn()
    clean(name)
  } catch (e) {
    check(`${name}: 끝까지 실행`, false, e.message.split('\n')[0])
  }
}

await section('설정 화면', async () => {
  await open()
  check(
    '처음부터 모든 레벨이 열려 있고 통과 표시는 없다',
    JSON.stringify(await levels()) === '{"open":10,"cleared":0,"selected":1}',
    JSON.stringify(await levels()),
  )
  check('레벨 칸에 제시 개수가 적혀 있다', (await text('[data-testid=level]')) === '1 8자리')
  await page.waitForSelector('[data-testid=backdrop] canvas')
  check(
    '넓은 화면에는 외울 개수만큼의 칸이 장식으로 뜬다',
    (await page.$eval('[data-testid=backdrop]', (e) => e.dataset.count)) === '8',
  )
  await page.click('[data-testid=level]:nth-child(5)')
  check(
    '레벨을 바꾸면 장식의 칸 수도 바뀐다',
    (await page.$eval('[data-testid=backdrop]', (e) => e.dataset.count)) === '30',
  )
  await page.$eval('[data-testid=backdrop] canvas', (e) => (e.dataset.mark = 'kept'))
  await tab('카드')
  check(
    '종목을 바꿔도 장식 캔버스는 새로 만들지 않고 그대로 쓴다',
    (await page.$eval('[data-testid=backdrop] canvas', (e) => e.dataset.mark)) === 'kept' &&
      (await page.$eval('[data-testid=backdrop]', (e) => e.dataset.count)) === '4',
  )
  await tab('숫자')
  check(
    '장식 때문에 화면이 세로로 넘치지 않는다',
    await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight),
  )
  await begin()
  check(
    '앞 레벨을 건너뛰고 레벨 5를 바로 시작할 수 있다',
    (await memoEntries()).join('').length === 30,
  )
  await click('그만두기')
  await page.waitForSelector('[data-screen=setup]')
  await page.click('[data-testid=level]:nth-child(1)')
  check(
    '이번 판에 조건이 요약돼 있다',
    (await text('[data-testid=panel]')) ===
      '이번 판 레벨 1 · 숫자 8자리 암기 1:00 회상 4:00 통과 8자리 최고 기록 없음 ? 시작',
    await text('[data-testid=panel]'),
  )
  check(
    '머리에 마크와 이름이 있다',
    (await page.$('[data-testid=logo] svg path')) !== null &&
      (await text('[data-testid=logo]')) === 'Memory Trainer',
    await text('[data-testid=logo]'),
  )
  for (let i = 0; i < 5; i++) await page.click('[data-testid=logo]')
  check(
    '시작 화면 로고를 다섯 번 누르면 카드가 쏟아진다',
    !!(await page.waitForSelector('[data-testid=storm] canvas')),
  )
  check(
    '카드가 쏟아지는 동안에도 뒤의 화면을 누를 수 있다',
    await page.evaluate(
      () =>
        !document.elementFromPoint(innerWidth / 2, innerHeight / 2).closest('[data-testid=storm]'),
    ),
  )
  await page.waitForSelector('[data-testid=storm]', { hidden: true })
  check('카드가 다 떨어지면 사라진다', !(await page.$('[data-testid=storm]')))
  check('설명은 처음에는 보이지 않는다', !(await page.$('dialog[open]')))
  await page.click('button[aria-label="규칙과 단축키 보기"]')
  check(
    '? 버튼을 누르면 규칙과 단축키가 창으로 뜬다',
    (await page.$$eval('dialog[open] h2, dialog[open] h3', (e) =>
      e.map((x) => x.textContent).join(),
    )) === '규칙,채점,시간,단축키,암기,회상',
  )
  await key('Escape')
  check('Esc로 닫힌다', !(await page.$('dialog[open]')))
  await page.click('button[aria-label="어두운 테마로 전환"]')
  await page.reload()
  await page.waitForSelector('[data-screen=setup]')
  check(
    '어두운 테마 선택이 새로고침 뒤에도 유지된다',
    (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark',
  )
})

await section('준비 시간', async () => {
  await open()
  await click('시작')
  await page.waitForSelector('[data-screen=prepare]')
  check(
    '묶음 면에 남은 시간과 건너뛰기',
    /^암기 시작까지 0:(20|19) 건너뛰기$/.test(await text('[data-testid=panel]')),
    await text('[data-testid=panel]'),
  )
  check(
    '준비 시간에는 남은 초만큼의 칸이 뜬다',
    (await page.$eval('[data-testid=backdrop]', (e) => e.dataset.count)) === '20',
  )
  check(
    '암기할 내용은 아직 보이지 않는다',
    (await page.$eval('[data-testid=memo]', (e) => getComputedStyle(e).visibility)) === 'hidden',
  )
  await key('Enter')
  await page.waitForSelector('[data-screen=run] [data-testid=memo]')
  check('Enter로 건너뛰면 암기가 1:00에서 시작한다', /1:00|0:59/.test(await text('[role=timer]')))
  await click('그만두기')
  await page.waitForSelector('[data-screen=setup]')
  await click('시작')
  await page.waitForSelector('[data-screen=prepare]')
  await click('그만두기')
  check('준비 중에도 그만둘 수 있다', !!(await page.waitForSelector('[data-screen=setup]')))
  await begin()
  await page.click('[data-testid=logo]')
  check(
    '훈련 중에 로고를 누르면 시작 화면으로 돌아간다',
    !!(await page.waitForSelector('[data-screen=setup]')),
  )
  await click('시작')
  await page.waitForSelector('[data-screen=prepare]')
  const t0 = Date.now()
  await sleep(20500)
  check(
    '준비 시간이 0이 되어도 잠깐 머문다',
    (await page.$('[data-screen=prepare]')) !== null &&
      (await text('[data-testid=panel]')).startsWith('암기 시작까지 0:00'),
    await text('[data-testid=panel]').catch(() => '화면이 이미 넘어감'),
  )
  await page.waitForSelector('[data-screen=run]', { timeout: 3000 })
  const waited = (Date.now() - t0) / 1000
  check('1초 머문 뒤 암기로 넘어간다', waited > 20.8 && waited < 22, `${waited}초`)
})

await section('숫자: 암기 키, 회상 편집, 레벨', async () => {
  await open()
  await begin()
  const digits = (await memoEntries()).join('')
  check('레벨 1은 8자리', digits.length === 8)
  check('훈련 중에는 설명 버튼이 없다', !(await page.$('button[aria-label="규칙과 단축키 보기"]')))
  await key('ArrowRight', 2)
  const a = await text('[data-testid=memo-position]')
  await key('Space')
  const b = await text('[data-testid=memo-position]')
  await key('ArrowRight', 3)
  await key('ArrowUp')
  check(
    '→ 다음, 스페이스·↑ 처음으로',
    a === '3 / 4' && b === '1 / 4' && (await text('[data-testid=memo-position]')) === '1 / 4',
    `${a} ${b}`,
  )
  await key('ArrowRight', 3)
  await sleep(700)
  await key('ArrowRight')
  await sleep(700)
  check('마지막에서 → 한 번은 끝내지 않는다', (await step()) === '암기')
  await key('ArrowRight', 2)
  await page.waitForSelector('[data-testid=num-recall]')
  check('마지막에서 → 빠르게 두 번이면 회상으로', (await step()) === '회상')

  await page.keyboard.type(digits[0] + digits.slice(2), { delay: 5 })
  await cell(1)
  await key('+')
  await page.keyboard.type(digits[1])
  check('+ 로 빈 칸을 끼워 넣어 빠뜨린 자리를 채운다', (await cells()) === digits, await cells())
  await cell(0)
  await key('-')
  check('− 로 칸을 지우면 뒤가 당겨진다', (await cells()) === digits.slice(1) + '_')
  await key('+')
  await page.keyboard.type(digits[0])
  await cell(3)
  await key('Backspace')
  check(
    'Backspace는 왼쪽 숫자를 지운다',
    (await cells()) === digits.slice(0, 2) + '_' + digits.slice(3),
  )
  let r = await grade()
  check(
    '한 자리 비우면 7/8, 미달, 다음 레벨 없음',
    r.score === '7 / 8자리' && r.meta.includes('미달') && !r.next,
    JSON.stringify(r),
  )

  check(
    '결과 화면에는 문제 수만큼의 칸이 뜬다',
    (await page.$eval('[data-testid=backdrop]', (e) => e.dataset.count)) === '8' &&
      (await page.$('[data-testid=backdrop] canvas')) !== null,
  )
  await click('처음으로')
  await page.waitForSelector('[data-screen=setup]')
  check('미달이면 통과 표시가 붙지 않는다', (await levels()).cleared === 0)

  await begin()
  const fresh = (await memoEntries()).join('')
  await key('Enter')
  await page.waitForSelector('[data-testid=num-recall]')
  await page.keyboard.type(fresh, { delay: 5 })
  r = await grade()
  check(
    '전부 맞히면 통과와 새 기록, 다음 레벨 버튼',
    r.meta.includes('통과') && r.meta.includes('새 기록') && r.next,
    JSON.stringify(r),
  )
  const intro = await page.$eval('[data-screen=result] h1 ~ p', (e) => ({
    text: e.textContent,
    lines: Math.round(
      e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight),
    ),
  }))
  check(
    '통과 문구는 다음 레벨 안내까지 한 줄',
    intro.text.includes('다음 레벨에서는') && intro.lines === 1,
    JSON.stringify(intro),
  )
  await begin('다음 레벨')
  check('다음 레벨은 12자리', (await memoEntries()).join('').length === 12)
  await click('그만두기')
  await page.waitForSelector('[data-screen=setup]')
  check(
    '설정으로 돌아오면 레벨 1에 통과 표시가 붙고 레벨 2가 골라져 있다',
    JSON.stringify(await levels()) === '{"open":10,"cleared":1,"selected":2}' &&
      (await page.$eval('[data-testid=level]:nth-child(1)', (e) =>
        e.getAttribute('aria-label'),
      )) === '레벨 1, 8자리, 통과',
    JSON.stringify(await levels()),
  )
  check(
    '통과한 칸은 고르지 않았을 때 solved 색으로 구분된다',
    await page.$eval('[data-testid=level]:nth-child(1)', (e) => {
      const solved = getComputedStyle(document.documentElement).getPropertyValue('--mt-solved')
      const probe = document.body.appendChild(document.createElement('i'))
      probe.style.color = solved
      const want = getComputedStyle(probe).color
      probe.remove()
      const plain = document.querySelector('[data-testid=level]:nth-child(3)')
      return (
        getComputedStyle(e.querySelector('svg')).color === want &&
        getComputedStyle(e).backgroundColor !== getComputedStyle(plain).backgroundColor
      )
    }),
  )
  await page.reload()
  await page.waitForSelector('[data-screen=setup]')
  check(
    '새로고침 뒤에도 유지된다',
    JSON.stringify(await levels()) === '{"open":10,"cleared":1,"selected":2}',
  )
  await page.click('[data-testid=level]:nth-child(1)')
  check(
    '기록을 세운 레벨을 고르면 이번 판에 최고 기록이 나온다',
    /최고 기록 8\/8 · 0:0\d\.\d/.test(await text('[data-testid=panel]')),
    await text('[data-testid=panel]'),
  )
  check(
    '통과 표시는 고른 칸에서 칸의 글자색을 따른다',
    await page.$eval('[data-testid=level]:nth-child(1)', (e) => {
      const icon = getComputedStyle(e.querySelector('svg')).color
      return icon === getComputedStyle(e).color && icon !== getComputedStyle(e).backgroundColor
    }),
  )
})

await section('단어: 2/3 통과, 끼워 넣기', async () => {
  await open()
  await tab('단어')
  check(
    '통과 기준이 개수보다 낮다',
    (await text('[data-testid=panel]')).includes('통과 4개') &&
      (await text('.note')).startsWith('2/3 이상'),
    await text('[data-testid=panel]'),
  )
  await begin()
  const words = await memoEntries()
  await key('Enter')
  await page.waitForSelector('[data-testid=word-list] input')
  for (const w of [words[0], ...words.slice(2, 5)]) {
    await page.keyboard.type(w)
    await key('Enter')
  }
  await (await page.$$('[data-testid=word-list] input'))[1].click()
  await key('+')
  await page.keyboard.type(words[1])
  const typed = await page.$$eval('[data-testid=word-list] input', (els) => els.map((e) => e.value))
  check(
    '+ 로 둘째 칸에 끼워 넣는다',
    typed.join() === [...words.slice(0, 5), ''].join(),
    typed.join(),
  )
  const r = await grade()
  check(
    '6개 중 5개로 통과',
    r.score === '5 / 6개' && r.meta.includes('통과') && r.next,
    JSON.stringify(r),
  )
})

await section('카드: 3D 덱, 칸에 놓기', async () => {
  await open()
  await tab('카드')
  await begin()
  await page.waitForSelector('[data-testid=deck] canvas', { timeout: 8000 })
  const cards = []
  for (let i = 0; i < 4; i++) {
    cards.push(await deckCurrent())
    if (i < 3) await key('ArrowRight')
  }
  check('레벨 1은 서로 다른 카드 4장', new Set(cards).size === 4)
  await sleep(700)
  await key('ArrowRight', 2)
  await page.waitForSelector('[data-testid=slot-recall]')
  await sleep(500)
  check(
    '아래에는 52장이 모두 있다(나온 카드를 알려 주지 않는다)',
    (await page.$$eval('[data-testid=pool-item]', (e) => e.length)) === 52,
  )
  await place(cards[0])
  await place(cards[2])
  await place(cards[3])
  await page.click('button[aria-label="2번 자리에 빈 칸 끼워 넣기"]')
  check(
    '칸 위 번호를 누르면 그 자리에 빈 칸이 끼어든다',
    (await slotKeys()) === [cards[0], '', cards[2], cards[3]].join('|'),
    await slotKeys(),
  )
  await place(cards[1])
  await page.click('[data-testid=slot]')
  const back = await page.$eval(
    `[data-testid=pool-item][data-key="${cards[0]}"]`,
    (e) => e.style.visibility !== 'hidden',
  )
  check('놓은 카드를 누르면 아래로 돌아간다', (await slotKeys()).startsWith('|') && back)
  await place(cards[0])
  const r = await grade()
  check('4장 전부 맞힘', r.score === '4 / 4장' && r.meta.includes('통과'), JSON.stringify(r))
})

await section('이미지: 사진, 칸 지우기', async () => {
  await open()
  await tab('이미지')
  await begin()
  await page.waitForSelector('[data-testid=deck] canvas', { timeout: 8000 })
  const ids = []
  for (let i = 0; i < 6; i++) {
    ids.push(await deckCurrent())
    if (i < 5) await key('ArrowRight')
  }
  check('레벨 1은 서로 다른 사진 6장', new Set(ids).size === 6)
  await key('Enter')
  await page.waitForSelector('[data-testid=slot-recall]')
  await sleep(600)
  check(
    '사진이 모두 불러와진다',
    (await page.$$eval(
      '[data-testid=pool-item] img',
      (els) => els.filter((i) => i.complete && i.naturalWidth > 0).length,
    )) === 6,
  )
  await place(ids[1])
  await key('ArrowLeft')
  await key('-')
  check('− 로 칸을 지우면 사진이 아래로 돌아간다', (await slotKeys()) === '|||||')
  for (const id of ids) await place(id)
  const r = await grade()
  check('6장 전부 맞힘', r.score === '6 / 6개', JSON.stringify(r))
})

await section('커스텀 모드', async () => {
  await open()
  await click('커스텀')
  await sleep(200)
  const field = (label) =>
    page.evaluateHandle(
      (l) =>
        [...document.querySelectorAll('[data-testid=custom-fields] label')]
          .find((e) => e.textContent.startsWith(l))
          .parentElement.querySelector('input'),
      label,
    )
  const fill = async (label, value) => {
    await (await field(label)).click()
    if (value === '') await key('Backspace')
    else await page.keyboard.type(String(value))
    await key('Tab')
  }
  const values = () =>
    page.$$eval('[data-testid=custom-fields] input', (els) =>
      els.map((e) => e.value || '없음').join(),
    )
  check(
    '기본값: 레벨 1 개수, 60초, 240초, 자동 넘김 없음',
    (await values()) === '8,60,240,없음',
    await values(),
  )
  await fill('자릿수', 999)
  check('범위를 넘는 개수는 최대값으로', (await values()).startsWith('80,'))
  await fill('자릿수', 10)
  await fill('암기 시간', 4)
  await fill('회상 시간', 3)
  await fill('자동 넘김', 2)
  await click('시작')
  await page.waitForSelector('[data-screen=prepare]')
  await click('건너뛰기')
  await page.waitForSelector('[data-screen=run] [data-testid=memo]')
  const t0 = Date.now()
  const seen = new Set()
  while (!(await page.$('[data-testid=num-recall]')) && Date.now() - t0 < 8000) {
    seen.add(await text('[data-testid=memo-position]').catch(() => ''))
    await sleep(80)
  }
  const memoSec = (Date.now() - t0) / 1000
  check('자동 넘김이 끝까지 간다', seen.has('5 / 5'), [...seen].join(' '))
  check('암기 시간이 다 되면 회상으로 넘어간다', memoSec > 3.5 && memoSec < 5, `${memoSec}초`)
  const t1 = Date.now()
  await page.waitForSelector('[data-screen=result]', { timeout: 8000 })
  const recallSec = (Date.now() - t1) / 1000
  check('회상 시간이 다 되면 채점된다', recallSec > 2.5 && recallSec < 4, `${recallSec}초`)
  await sleep(600)
  check(
    '결과에 커스텀으로 표시되고 판정·기록이 없다',
    (await text('[data-testid=panel]')) ===
      '커스텀 · 숫자 10자리 0 / 10자리 암기 0:04.0 회상 0:03.0 처음으로 다시하기',
    await text('[data-testid=panel]'),
  )
  const saved = await stored()
  check(
    '커스텀 결과는 레벨과 최고 기록에 남지 않는다',
    saved.disciplines.numbers.settings.level === 1 &&
      Object.keys(saved.disciplines.numbers.bests).length === 0,
    JSON.stringify(saved.disciplines.numbers),
  )
  await page.reload()
  await page.waitForSelector('[data-screen=setup]')
  check('입력한 값이 새로고침 뒤에도 유지된다', (await values()) === '10,4,3,2', await values())
  await fill('자동 넘김', '')
  check('자동 넘김을 비우면 꺼진다', (await values()).endsWith(',없음'))
})

await section('저장돼 있던 데이터', async () => {
  await open({
    last: 'words',
    theme: 'dark',
    disciplines: {
      words: {
        bests: { 2: { correct: 9, total: 10, memoMs: 41000, at: 1 } },
        settings: {
          mode: 'custom',
          level: 2,
          custom: { count: 12, memoSec: 30, recallSec: 90, autoSec: 0 },
        },
      },
      numbers: { unlocked: 2, bests: { 1: { correct: 8, total: 8, memoMs: 20000, at: 1 } } },
    },
  })
  check(
    '마지막 종목과 테마가 그대로',
    (await text('nav [aria-current]')) === '단어' &&
      (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark',
  )
  check(
    '커스텀 값이 그대로',
    (await page.$$eval('[data-testid=custom-fields] input', (els) =>
      els.map((e) => e.value || '없음').join(),
    )) === '12,30,90,없음',
  )
  await click('레벨')
  await sleep(200)
  check(
    '고른 레벨이 그대로이고 통과한 레벨에 표시가 붙는다',
    JSON.stringify(await levels()) === '{"open":10,"cleared":1,"selected":2}',
    JSON.stringify(await levels()),
  )
  check(
    '최고 기록이 그 레벨에 나온다',
    (await text('[data-testid=panel]')).includes('9/10 · 0:41.0'),
    await text('[data-testid=panel]'),
  )
  await tab('숫자')
  check(
    '잠금이 있던 때의 저장도 읽고, 통과하지 않은 첫 레벨을 고른다',
    JSON.stringify(await levels()) === '{"open":10,"cleared":1,"selected":2}',
    JSON.stringify(await levels()),
  )
})

await section('좁은 화면', async () => {
  await open(
    { last: 'cards', disciplines: { cards: { settings: { level: 10 } } } },
    { width: 390, height: 780, deviceScaleFactor: 2 },
  )
  check('설정 화면이 가로로 넘치지 않는다', !(await overflow()))
  check('좁은 화면에는 장식이 없다', !(await page.$('[data-testid=backdrop]')))
  await begin()
  await page.waitForSelector('[data-testid=deck] canvas', { timeout: 8000 })
  check('52장 암기 화면이 넘치지 않는다', !(await overflow()))
  await key('Enter')
  await page.waitForSelector('[data-testid=slot-recall]')
  check('52장 회상 화면이 넘치지 않는다', !(await overflow()))
})

await section('좁은 화면: 긴 암기 목록', async () => {
  await open(
    { last: 'numbers', disciplines: { numbers: { settings: { level: 10 } } } },
    { width: 390, height: 780, deviceScaleFactor: 2 },
  )
  await begin()
  const navTop = () =>
    page.$eval('[data-testid=memo-position]', (e) => Math.round(e.getBoundingClientRect().top))
  const before = await navTop()
  await key('ArrowRight', 38)
  await sleep(200)
  check(
    '끝까지 넘겨도 화면은 스크롤되지 않고 넘김 버튼이 제자리에 있다',
    (await page.evaluate(() => Math.round(scrollY))) === 0 && (await navTop()) === before,
  )
})

await browser.close()
server.kill()
console.log(
  failures.length ? `\n실패 ${failures.length}건:\n- ${failures.join('\n- ')}` : '\n모두 통과',
)
process.exit(failures.length ? 1 : 0)
