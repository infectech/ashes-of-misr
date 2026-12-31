import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const server = await createServer({
  server: { port: 5227, host: '127.0.0.1' },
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
fs.mkdirSync('.playtest', { recursive: true })
try {
  await page.goto('http://127.0.0.1:5227/?test')
  await page.waitForFunction(() => window.game?.scene?.isActive('title'))
  await page.evaluate(async () => {
    const { start, state } = await import('/src/state/GameState.ts')
    state.staffUnlocked = false
    state.cleared = []
    start(2, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await page.waitForFunction(() => window.game.scene.getScene('game').tuwa)
  await page.keyboard.down('s')
  await page.waitForTimeout(2400)
  assert.equal(await page.evaluate(() => window.game.scene.getScene('game').tuwa.sheltered), true)
  assert.equal(await page.evaluate(() => window.game.scene.getScene('game').tuwa.push), 0)
  await page.keyboard.up('s')
  await page.waitForTimeout(100)
  assert.ok(await page.evaluate(() => window.game.scene.getScene('game').tuwa.push > 0))
  await page.screenshot({ path: '.playtest/tuwa-foothills.png' })

  const read = () =>
    page.evaluate(() => {
      const s = window.game.scene.getScene('game'),
        p = s.hero
      return {
        x: p.x,
        y: p.y,
        vy: p.body.velocity.y,
        on: p.body.blocked.down,
        ended: s.ended,
        mode: p.mode,
      }
    })
  await page.keyboard.press('j')
  await page.keyboard.press('k')
  await page.keyboard.press('l')
  assert.ok(!['Slash', 'Parry', 'StaffStrike'].includes((await read()).mode))
  assert.equal(
    await page.evaluate(async () => (await import('/src/levels/levelData.ts')).valley.lore),
    'Lost in the freezing dark near Mount Tur, a traveler sought nothing more than a glowing ember to warm his family. Yet the fire did not consume the wood\u2014it crowned the silence of the sacred valley of Tuwa. There, stripped of worldly trappings, he was entrusted with a message for the proudest throne on earth. What looked like an ordinary shepherd\u2019s staff became a sign that would answer bronze spears and sorcery alike.',
  )
  const floors = await page.evaluate(() => window.game.scene.getScene('game').level.floors)
  for (let i = 1; i < floors.length; i++) {
    const [x, y, w] = floors[i],
      previous = floors[i - 1],
      right = x >= previous[0],
      dir = right ? 'd' : 'a'
    let p = await read()
    const overlap =
      Math.min(previous[0] + previous[2] - 7, x + w - 7) - Math.max(previous[0] + 7, x + 7)
    if (overlap >= 0) {
      const aim =
        (Math.min(previous[0] + previous[2] - 7, x + w - 7) + Math.max(previous[0] + 7, x + 7)) / 2
      const key = p.x < aim ? 'd' : 'a'
      await page.keyboard.down(key)
      await page.waitForFunction(
        ({ aim, key }) => {
          const p = window.game.scene.getScene('game').hero
          return key === 'd' ? p.x >= aim : p.x <= aim
        },
        { aim, key },
      )
      await page.keyboard.up(key)
      await page.waitForTimeout(80)
      await page.keyboard.press('Space')
      await page.waitForTimeout(240)
      await page.waitForFunction((y) => {
        const p = window.game.scene.getScene('game').hero
        return p.body.blocked.down && Math.abs(p.y - y) < 3
      }, y)
      console.log('Overlapping step', i, await read())
      continue
    }
    const launch = right ? previous[0] + previous[2] - (previous[3] ? 28 : 9) : previous[0] + 9
    if ((right && p.x < launch) || (!right && p.x > launch)) {
      await page.keyboard.down(dir)
      await page.waitForFunction(
        ({ launch, right }) => {
          const p = window.game.scene.getScene('game').hero
          return right ? p.x >= launch : p.x <= launch
        },
        { launch, right },
        { timeout: 5000 },
      )
      await page.keyboard.up(dir)
    }
    await page.keyboard.down(dir)
    await page.keyboard.press('Space')
    // Dash across the exposed gap near the jump apex, rather than teleporting the traveler.
    await page.waitForTimeout(250)
    await page.keyboard.press('c')
    const target = right ? x + Math.min(w / 2, 27) : x + w - 16
    await page.waitForFunction(
      ({ target, right }) => {
        const s = window.game.scene.getScene('game')
        return s.ended || (right ? s.hero.x >= target : s.hero.x <= target)
      },
      { target, right },
      { timeout: 3500 },
    )
    await page.keyboard.up(dir)
    await page.waitForFunction(
      (y) => {
        const s = window.game.scene.getScene('game')
        return s.ended || (s.hero.body.blocked.down && s.hero.y <= y + 3)
      },
      y,
      { timeout: 3500 },
    )
    p = await read()
    console.log('Ledge', i, Math.round(p.x), Math.round(p.y))
    assert.equal(p.ended, false, 'Climb died at ledge ' + i)
    if (await page.evaluate(() => window.game.scene.getScene('game').tuwa.awakened)) break
    if (i === 9) {
      await page.screenshot({ path: '.playtest/tuwa-threshold.png' })
    }
    if (i === 11) {
      await page.keyboard.down('d')
      await page.waitForFunction(() => window.game.scene.getScene('game').hero.x > 715)
      await page.keyboard.up('d')
      await page.keyboard.press('e')
      assert.equal(
        await page.evaluate(() => window.game.scene.getScene('game').tuwa.inspected),
        true,
      )
    }
  }
  await page.keyboard.down('d')
  await page.waitForFunction(() => window.game.scene.getScene('game').tuwa.awakened)
  await page.keyboard.up('d')
  await page.waitForTimeout(1200)
  await page.screenshot({ path: '.playtest/tuwa-summit.png' })
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('ashes-of-misr-save')))
  assert.equal(save.staffUnlocked, true)
  assert.ok(save.cleared.includes(2) && save.unlocked.includes(3))
  assert.equal(save.chapter, 3)
  await page.keyboard.press('l')
  assert.equal((await read()).mode, 'StaffStrike')
  await page.waitForFunction(() => window.game.scene.getScene('game').chapter === 3, null, {
    timeout: 10000,
  })
  await page.evaluate(() => window.game.scene.getScene('game').scene.start('chronicles'))
  await page.waitForFunction(() => window.game.scene.isActive('chronicles'))
  assert.ok(
    await page.evaluate(() =>
      window.game.scene
        .getScene('chronicles')
        .textures.exists('type-#e8a848-1-III. The Sacred Valley'),
    ),
  )
  await page.screenshot({ path: '.playtest/tuwa-chronicle.png' })
  await page.reload()
  await page.waitForFunction(() => window.game?.scene?.isActive('title'))
  assert.equal(
    await page.evaluate(async () => (await import('/src/state/GameState.ts')).state.staffUnlocked),
    true,
  )
  for (const [checkpoint, y] of [
    [345, 540],
    [610, 340],
    [875, 160],
  ]) {
    await page.evaluate(async (checkpoint) => {
      const { start } = await import('/src/state/GameState.ts')
      start(2, checkpoint)
      window.game.scene.stop('title')
      window.game.scene.stop('chronicles')
      if (window.game.scene.isActive('game')) window.game.scene.getScene('game').scene.restart()
      else window.game.scene.start('game')
    }, checkpoint)
    await page.waitForFunction(
      ({ checkpoint, y }) => {
        const s = window.game.scene.getScene('game')
        return (
          s.scene.isActive() &&
          s.chapter === 2 &&
          Math.abs(s.hero.x - (checkpoint + 13)) < 8 &&
          Math.abs(s.hero.y - y) < 3
        )
      },
      { checkpoint, y },
    )
    assert.equal((await read()).ended, false)
    console.log('Checkpoint restored', checkpoint)
  }
  // A focused fixture verifies collapse/recovery timing separately from the input-only ascent.
  await page.evaluate(() => {
    const s = window.game.scene.getScene('game')
    s.cameras.main.setScroll(s.cameras.main.clampX(465 - 115), s.cameras.main.clampY(419 - 115))
    s.hero.body.reset(465, 419)
    s.hero.setVelocity(0, 0)
  })
  await page.waitForFunction(
    () => !window.game.scene.getScene('game').tuwa.weak.find((l) => l.floor[0] === 435).body.enable,
  )
  await page.keyboard.press('Escape')
  const frozen = await page.evaluate(() => window.game.scene.getScene('game').clock)
  await page.waitForTimeout(500)
  assert.equal(await page.evaluate(() => window.game.scene.getScene('game').clock), frozen)
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const s = window.game.scene.getScene('game')
    s.cameras.main.setScroll(s.cameras.main.clampX(640 - 115), s.cameras.main.clampY(340 - 115))
    s.hero.body.reset(640, 339)
    s.hero.setVelocity(0, 0)
  })
  await page.waitForFunction(
    () => window.game.scene.getScene('game').tuwa.weak.find((l) => l.floor[0] === 435).body.enable,
    null,
    { timeout: 5000 },
  )
  console.log('Crumbling shale collapse, pause safety and recovery passed.')

  const mobile = await browser.newContext({ viewport: { width: 960, height: 540 }, hasTouch: true })
  const phone = await mobile.newPage()
  phone.on('pageerror', (e) => errors.push(String(e)))
  await phone.goto('http://127.0.0.1:5227/?test')
  await phone.waitForFunction(() => window.game?.scene?.isActive('title'))
  await phone.evaluate(async () => {
    const { start, state } = await import('/src/state/GameState.ts')
    state.staffUnlocked = false
    start(2, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await phone.waitForFunction(() => window.game.scene.getScene('game').tuwa)
  const buttons = await phone.evaluate(() => {
    const t = window.game.scene.getScene('game').touch
    return [...t.buttons].map(([a, b]) => [a, b.visible])
  })
  assert.ok(!buttons.some(([a]) => a === 'KeyJ' || a === 'KeyK'))
  assert.ok(buttons.some(([a, v]) => a === 'hide' && v))
  assert.ok(buttons.some(([a, v]) => a === 'KeyL' && !v))
  const cdp = await mobile.newCDPSession(phone)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 888, y: 471 }],
  })
  await phone.waitForTimeout(250)
  assert.equal(await phone.evaluate(() => window.game.scene.getScene('game').hero.mode), 'Crouch')
  assert.equal(await phone.evaluate(() => window.game.scene.getScene('game').tuwa.sheltered), true)
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await phone.touchscreen.tap(894, 369)
  await phone.waitForTimeout(100)
  assert.ok(await phone.evaluate(() => window.game.scene.getScene('game').hero.body.velocity.y < 0))
  await phone.touchscreen.tap(792, 471)
  assert.equal(await phone.evaluate(() => window.game.scene.getScene('game').hero.mode), 'Dash')
  await phone.screenshot({ path: '.playtest/tuwa-mobile.png' })
  await mobile.close()
  assert.equal(errors.length, 0, errors.join('\n'))
  console.log('Sacred Valley ascent, landmark, save, pulse and Level 4 transition passed.')
} catch (e) {
  console.log(
    await page.evaluate(() => {
      const s = window.game.scene.getScene('game'),
        p = s.hero
      return {
        x: p.x,
        y: p.y,
        vx: p.body.velocity.x,
        vy: p.body.velocity.y,
        mode: p.mode,
        on: p.body.blocked.down,
        charges: p.charges,
        ended: s.ended,
      }
    }),
  )
  await page.screenshot({ path: '.playtest/tuwa-failure.png' })
  throw e
} finally {
  await browser.close()
  await server.close()
}
