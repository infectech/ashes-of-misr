import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const server = await createServer({
  server: { port: 5230, host: '127.0.0.1' },
})
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
const evaluate = (fn) => page.evaluate(fn)
const wait = (ms) => page.waitForTimeout(ms)
fs.mkdirSync('.playtest', { recursive: true })
async function place(x, y = 140) {
  await page.evaluate(
    ({ x, y }) => {
      const s = window.game.scene.getScene('game'),
        p = s.hero
      p.body.reset(x, y - 1)
      p.setVelocity(0)
      p.lock = p.relic = 0
      s.sea.chase = x - 170
    },
    { x, y },
  )
  await wait(100)
}
try {
  await page.goto('http://127.0.0.1:5230/?test')
  await page.waitForFunction(() => window.game?.scene.isActive('title'))
  await evaluate(async () => {
    const { start, state } = await import('/src/state/GameState.ts')
    state.staffUnlocked = false
    start(4, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await page.waitForFunction(() => window.game.scene.getScene('game').sea)
  assert.equal(await evaluate(() => window.game.scene.getScene('game').level.width), 2500)
  assert.equal(
    await evaluate(async () => (await import('/src/state/GameState.ts')).state.staffUnlocked),
    true,
  )
  const data = await evaluate(async () => {
    const { crossing, sea } = await import('/src/levels/levelData.ts')
    return { captions: crossing.captions.map((c) => c[1]), lore: crossing.lore, title: sea.title }
  })
  assert.equal(data.title, 'V. The Parted Sea')
  assert.ok(data.captions[2].includes('tyrant—only'))
  assert.ok(data.lore.includes('water’s edge'))
  assert.ok(!JSON.stringify(data).includes('�'))
  await page.keyboard.press('Escape')
  const paused = await evaluate(() => window.game.scene.getScene('game').sea.chase)
  await wait(300)
  assert.equal(await evaluate(() => window.game.scene.getScene('game').sea.chase), paused)
  await page.keyboard.press('Escape')
  await wait(3200)
  await page.screenshot({ path: '.playtest/sea-shore.png' })
  // Disabled combat and momentum-preserving pulse.
  await place(690)
  await page.keyboard.press('j')
  await page.keyboard.press('k')
  assert.ok((await evaluate(() => window.game.scene.getScene('game').hero.slashBuffer)) <= 0)
  await page.keyboard.press('l')
  await wait(200)
  assert.equal(
    await evaluate(() => window.game.scene.getScene('game').sea.barriers[0].wall.active),
    false,
  )
  assert.ok((await evaluate(() => window.game.scene.getScene('game').hero.body.velocity.x)) > 80)
  await page.keyboard.press('Space')
  await wait(40)
  assert.ok(
    (await evaluate(() => window.game.scene.getScene('game').hero.body.velocity.y)) < 0,
    'Pulse must not block jumping',
  )
  await place(350)
  const silt = await evaluate(() => window.game.scene.getScene('game').sea.pace)
  assert.equal(silt, 89)
  await page.keyboard.press('c')
  await wait(50)
  assert.ok((await evaluate(() => window.game.scene.getScene('game').hero.body.velocity.x)) > 180)
  // Relic reading is safe and optional; timer does not advance the pursuit.
  await place(915, 120)
  await page.keyboard.press('e')
  assert.equal(await evaluate(() => window.game.scene.getScene('game').sea.inspected), true)
  const frozen = await evaluate(() => window.game.scene.getScene('game').sea.chase)
  await wait(700)
  assert.equal(await evaluate(() => window.game.scene.getScene('game').sea.chase), frozen)
  await page.screenshot({ path: '.playtest/sea-relic.png' })
  await page.keyboard.press('e')
  await place(1310)
  assert.equal(
    await evaluate(async () => (await import('/src/state/GameState.ts')).state.checkpoint),
    1300,
  )
  // Collision costs distance, not health; pulse suppresses nearby foam.
  await evaluate(() => {
    const s = window.game.scene.getScene('game')
    s.sea.hit()
    s.hero.body.reset(1360, 139)
    s.sea.pulse()
  })
  assert.equal(await evaluate(() => window.game.scene.getScene('game').hero.hp), 6)
  assert.ok((await evaluate(() => window.game.scene.getScene('game').sea.stumble)) > 0)
  // Capture and falls both restore the latest checkpoint without a Fallen menu.
  await evaluate(() => {
    const s = window.game.scene.getScene('game')
    s.sea.chase = s.hero.x + 20
  })
  await wait(550)
  assert.ok((await evaluate(() => Math.abs(window.game.scene.getScene('game').hero.x - 1313))) < 60)
  await evaluate(() => {
    const s = window.game.scene.getScene('game')
    s.hero.body.reset(s.hero.x, 220)
  })
  await wait(550)
  assert.equal(await evaluate(() => window.game.scene.getScene('game').ended), false)
  // Full traversal using input commands, no teleports or disabled collisions.
  await evaluate(async () => {
    const { start, state } = await import('/src/state/GameState.ts')
    state.cleared = [0, 1, 2, 3]
    start(4, 0)
    window.game.scene.getScene('game').scene.restart()
  })
  await wait(150)
  const trace = []
  let lastX = 0,
    resets = 0,
    completed = false,
    jumps = 0,
    pulses = 0
  for (let i = 0; i < 450; i++) {
    const info = await evaluate(() => {
      const s = window.game.scene.getScene('game'),
        p = s.hero
      const floor = s.level.floors.find(
        ([x, y, w]) => p.x >= x - 2 && p.x < x + w && Math.abs(p.y - y) < 4,
      )
      return {
        x: p.x,
        y: p.y,
        on: p.body.blocked.down,
        lock: p.lock,
        phase: s.sea.phase,
        edge: floor ? floor[0] + floor[2] - p.x : 999,
        barrier: s.sea.barriers.some((b) => b.wall.active && b.x > p.x && b.x - p.x < 59),
        hazard:
          s.sea.debris.some((d) => d.phase !== 'spent' && Math.abs(d.x - p.x) < 50) ||
          [1370, 1740, 1940].some((x) => x > p.x && x - p.x < 48),
        relic: p.relic,
      }
    })
    trace.push(info)
    if (trace.length > 25) trace.shift()
    if (info.phase !== 'chase') {
      completed = true
      break
    }
    if (info.x < lastX - 150) {
      resets++
      console.log('Crossing retry after', lastX, trace)
    }
    lastX = info.x
    if (info.on && info.edge < 40 && info.x < 2000 && !info.lock) {
      await page.keyboard.press('Space')
      jumps++
    }
    if ((info.barrier || info.hazard) && info.relic <= 0 && !info.lock) {
      await page.keyboard.press('l')
      pulses++
    }
    if (info.x > 220 && info.x < 240) await page.screenshot({ path: '.playtest/sea-trench.png' })
    await wait(80)
  }
  assert.ok(
    completed,
    `Traversal stopped at ${lastX}, resets ${resets}, jumps ${jumps}, pulses ${pulses}`,
  )
  assert.equal(resets, 0, 'Natural crossing must be possible without retries')
  assert.deepEqual(
    await evaluate(() => [...window.game.scene.getScene('game').sea.captionsSeen]),
    [0, 1],
  )
  await wait(600)
  await page.screenshot({ path: '.playtest/sea-collapse.png' })
  await wait(2100)
  assert.equal(
    await evaluate(async () => (await import('/src/state/GameState.ts')).state.cleared.includes(4)),
    true,
  )
  assert.ok(await evaluate(() => window.game.scene.getScene('game').sea.captionsSeen.has(2)))
  await page.screenshot({ path: '.playtest/sea-dawn.png' })
  await page.waitForFunction(() => window.game.scene.isActive('ending'), {
    timeout: 12000,
  })
  await wait(1400)
  await page.screenshot({ path: '.playtest/sea-ending.png' })
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => window.game.scene.isActive('chronicles'))
  await page.screenshot({ path: '.playtest/sea-chronicle.png' })
  assert.deepEqual(
    JSON.parse(await evaluate(() => localStorage.getItem('ashes-of-misr-save'))).cleared,
    [0, 1, 2, 3, 4],
  )
  for (const title of [
    'I. The Reed Basket',
    'II. The Exile',
    'III. The Sacred Valley',
    'IV. The Court of Iron',
    'V. The Parted Sea',
  ]) {
    await page.keyboard.press('ArrowRight')
    assert.ok(
      await page.evaluate(
        (title) =>
          window.game.scene
            .getScene('chronicles')
            .children.list.some((o) => o.list?.some((c) => c.texture?.key.includes(title))),
        title,
      ),
    )
  }
  // Reopening the ending must not retain callbacks to destroyed tide art.
  await evaluate(() => {
    window.game.scene.stop('chronicles')
    window.game.scene.start('ending')
  })
  await wait(250)
  await page.keyboard.press('Escape')
  await page.waitForFunction(() => window.game.scene.isActive('title'))
  // Touch controls expose precisely the three chase actions, not melee.
  const mobile = await browser.newContext({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  })
  const phone = await mobile.newPage()
  phone.on('pageerror', (e) => errors.push(String(e)))
  await phone.goto('http://127.0.0.1:5230/?test')
  await phone.waitForFunction(() => window.game?.scene.isActive('title'))
  await phone.evaluate(async () => {
    const { start } = await import('/src/state/GameState.ts')
    start(4, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await phone.waitForFunction(() => window.game.scene.getScene('game').touch)
  assert.deepEqual(
    await phone.evaluate(() => [...window.game.scene.getScene('game').touch.buttons.keys()]),
    ['left', 'right', 'Space', 'KeyC', 'KeyL'],
  )
  await phone.screenshot({ path: '.playtest/sea-touch.png' })
  async function tap(action) {
    const point = await phone.evaluate((action) => {
      const s = window.game.scene.getScene('game'),
        b = s.touch.buttons.get(action)
      const rect = s.game.canvas.getBoundingClientRect()
      return {
        x: rect.left + (b.x * 2 * rect.width) / 640,
        y: rect.top + (b.y * 2 * rect.height) / 360,
      }
    }, action)
    await phone.touchscreen.tap(point.x, point.y)
  }
  await tap('Space')
  await phone.waitForTimeout(60)
  assert.ok(
    (await phone.evaluate(() => window.game.scene.getScene('game').hero.body.velocity.y)) < 0,
  )
  await tap('KeyL')
  assert.ok((await phone.evaluate(() => window.game.scene.getScene('game').hero.relic)) > 0)
  await tap('KeyC')
  await phone.waitForTimeout(50)
  assert.equal(await phone.evaluate(() => window.game.scene.getScene('game').hero.mode), 'Dash')
  assert.deepEqual(errors, [])
  console.log(
    'SEA PASS: pulse, silt/dash, safe relic, checkpoint retries, full input crossing, collapse, save, ending, Chronicles, touch; no runtime errors.',
  )
} finally {
  await browser.close()
  await server.close()
}
