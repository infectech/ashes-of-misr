import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const server = await createServer({ server: { port: 5228, host: '127.0.0.1' } })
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
const scene = (fn) => page.evaluate(fn)
const wait = (ms) => page.waitForTimeout(ms)
async function place(x, y = 140) {
  await page.evaluate(
    ({ x, y }) => {
      const s = window.game.scene.getScene('game'),
        p = s.hero
      p.body.reset(x, y)
      p.setVelocity(0)
      p.invuln = 100000
      p.lock = p.relic = 0
      p.slashBuffer = 0
    },
    { x, y },
  )
  await wait(100)
}
try {
  await page.goto('http://127.0.0.1:5228/?test')
  await page.waitForFunction(() => window.game?.scene?.isActive('title'))
  await scene(async () => {
    const { start, state } = await import('/src/state/GameState.ts')
    state.staffUnlocked = false
    state.cleared = []
    start(3, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await page.waitForFunction(() => window.game.scene.getScene('game').court)
  assert.equal(await scene(() => window.game.scene.getScene('game').level.width), 2100)
  assert.equal(
    await scene(async () => (await import('/src/state/GameState.ts')).state.staffUnlocked),
    true,
  )
  await wait(1800)
  await page.screenshot({ path: '.playtest/court-outer.png' })
  // Real keyboard combat against the first guard, including the three-hit combo.
  await place(207)
  await scene(() => {
    const e = window.game.scene.getScene('game').foes[0]
    e.stun(3000)
    e.hp = 12
  })
  const combos = []
  for (let i = 0; i < 3; i++) {
    await page.keyboard.press('j')
    await wait(i === 2 ? 160 : 90)
    combos.push(await scene(() => window.game.scene.getScene('game').hero.combo))
    await wait(200)
  }
  assert.deepEqual(combos, [1, 2, 3])
  assert.ok(await scene(() => window.game.scene.getScene('game').foes[0].hp < 12))
  await place(209)
  await scene(() => {
    const s = window.game.scene.getScene('game'),
      e = s.foes[0]
    e.body.reset(232, 140)
    e.facing = -1
    e.phase = 'windup'
    e.timer = 35
    e.connected = false
  })
  await page.keyboard.press('k')
  await wait(160)
  assert.ok(await scene(() => window.game.scene.getScene('game').hero.parries > 0))
  await place(357)
  await page.keyboard.press('l')
  await wait(500)
  assert.equal(await scene(() => window.game.scene.getScene('game').gates[0].wall.active), false)
  // Reflections retain projectiles and make them hurt enemies rather than the player.
  await place(460)
  await scene(() => {
    const s = window.game.scene.getScene('game')
    s.serpent(435, 140, 1)
  })
  await page.keyboard.press('l')
  await wait(160)
  assert.ok(await scene(() => window.game.scene.getScene('game').snakes.some((n) => n.reflected)))
  // Save only the three explicit lanterns, and restore health there.
  await place(570)
  await wait(250)
  assert.equal(
    await scene(async () => (await import('/src/state/GameState.ts')).state.checkpoint),
    550,
  )
  await place(843)
  await page.keyboard.press('l')
  await wait(260)
  assert.equal(
    await scene(
      () => window.game.scene.getScene('game').foes.find((e) => e.kind === 'sorcerer').active,
    ),
    false,
  )
  await place(930)
  await page.keyboard.press('e')
  await wait(200)
  assert.equal(await scene(() => window.game.scene.getScene('game').court.inspected), true)
  await page.screenshot({ path: '.playtest/court-relic.png' })
  await place(1220)
  await wait(200)
  assert.equal(
    await scene(async () => (await import('/src/state/GameState.ts')).state.checkpoint),
    1200,
  )
  await page.reload()
  await page.waitForFunction(() => window.game?.scene?.isActive('title'))
  await scene(() => {
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await page.waitForFunction(() => window.game.scene.getScene('game').court)
  assert.equal(await scene(() => window.game.scene.getScene('game').hero.x), 1213)
  await scene(() => {
    const s = window.game.scene.getScene('game')
    s.hero.invuln = 100000
    s.foes.filter((e) => e.kind !== 'champion').forEach((e) => e.stun(60000))
  })
  // Cross every collapsing arch with actual movement / jump inputs, without warping.
  const route = await scene(() =>
    window.game.scene.getScene('game').level.floors.filter((f) => f[0] >= 1200),
  )
  for (let i = 1; i < route.length; i++) {
    const previous = route[i - 1],
      next = route[i],
      launch = previous[0] + previous[2] - 13
    await page.keyboard.down('d')
    await page.waitForFunction((x) => window.game.scene.getScene('game').hero.x >= x, launch)
    await page.keyboard.press('Space')
    await page.waitForFunction((x) => window.game.scene.getScene('game').hero.x >= x, next[0] + 18)
    await page.keyboard.up('d')
    await page.waitForFunction((y) => {
      const s = window.game.scene.getScene('game')
      if (s.ended) throw Error('Gallery traversal fell')
      return s.hero.body.blocked.down && Math.abs(s.hero.y - y) < 2
    }, next[1])
  }
  assert.equal(await scene(() => window.game.scene.getScene('game').ended), false)
  await place(1665)
  await wait(200)
  await page.keyboard.press('l')
  await wait(350)
  assert.equal(
    await scene(() => window.game.scene.getScene('game').gates.at(-1).wall.active),
    false,
  )
  await place(1745)
  await wait(1400)
  assert.equal(await scene(() => window.game.scene.getScene('game').court.entered), true)
  assert.equal(await scene(() => window.game.scene.getScene('game').shown), 3)
  assert.ok(await scene(() => window.game.scene.getScene('game').court.stormMix > 0.99))
  await page.screenshot({ path: '.playtest/court-champion.png' })
  // Observe all boss attacks through their state machine, including landing dust waves.
  const seen = new Set()
  for (let i = 0; i < 3; i++) {
    await place(i === 1 ? 1810 : 1855)
    await page.evaluate((i) => {
      const s = window.game.scene.getScene('game'),
        e = s.foes.find((e) => e.kind === 'champion')
      e.body.reset(1910, 140)
      e.phase = 'patrol'
      e.attackIndex = i
      e.timer = 0
      e.hp = [e.maxHp, Math.floor(e.maxHp / 2), Math.floor(e.maxHp / 4)][i]
    }, i)
    await wait(100)
    assert.equal(await scene(() => window.game.scene.getScene('game').foes.at(-1).stage), i + 1)
    seen.add(
      await scene(
        () => window.game.scene.getScene('game').foes.find((e) => e.kind === 'champion').attackKind,
      ),
    )
    await wait(i === 2 ? 1700 : 800)
    if (i === 2) {
      assert.equal(await scene(() => window.game.scene.getScene('game').court.phaseTwo), true)
      assert.ok(await scene(() => window.game.scene.getScene('game').snakes.some((n) => n.wave)))
    }
  }
  assert.deepEqual([...seen], ['cleave', 'lunge', 'slam'])
  await page.screenshot({ path: '.playtest/court-phase-two.png' })
  // Finish with a keyboard slash; then verify collapse, persistence, Chronicles and Level 5.
  await place(1885)
  await scene(() => {
    const e = window.game.scene.getScene('game').foes.find((e) => e.kind === 'champion')
    e.body.reset(1908, 140)
    e.hp = 1
    e.stun(4000)
  })
  await page.keyboard.press('j')
  await wait(300)
  assert.equal(await scene(() => window.game.scene.getScene('game').ended), true)
  await page.waitForFunction(() => window.game.scene.getScene('game').victory)
  const save = await scene(() => JSON.parse(localStorage.getItem('ashes-of-misr-save')))
  assert.ok(save.cleared.includes(3))
  assert.ok(save.unlocked.includes(4))
  assert.equal(save.chapter, 4)
  await page.waitForFunction(() => window.game.scene.getScene('game').chapter === 4)
  await scene(() => window.game.scene.getScene('game').scene.start('chronicles'))
  await wait(300)
  assert.equal(await scene(() => window.game.scene.isActive('chronicles')), true)
  const chronicleTextures = await scene(() =>
    window.game.scene
      .getScene('chronicles')
      .children.list.flatMap((o) => o.list?.map((c) => c.texture?.key ?? '') ?? []),
  )
  assert.ok(chronicleTextures.some((k) => k.includes('IV. The Court of Iron')))
  assert.ok(chronicleTextures.some((k) => k.includes('Still, the throne refused to yield.')))
  assert.ok(
    await scene(async () =>
      (await import('/src/levels/levelData.ts')).court.lore.includes('illusions\u2014yet'),
    ),
  )

  await page.screenshot({ path: '.playtest/court-chronicle.png' })
  await scene(() => {
    window.game.scene.stop('chronicles')
    window.game.scene.start('game')
  })
  await page.waitForFunction(() => window.game.scene.getScene('game').chapter === 4)
  // Touch layout uses four combat actions: the fourth is tap-dash / hold-pulse.
  const mobile = await browser.newContext({
    viewport: { width: 960, height: 540 },
    isMobile: true,
    hasTouch: true,
  })
  const phone = await mobile.newPage()
  phone.on('pageerror', (e) => errors.push(String(e)))
  await phone.goto('http://127.0.0.1:5228/?test')
  await phone.waitForFunction(() => window.game?.scene?.isActive('title'))
  await phone.evaluate(async () => {
    const { start } = await import('/src/state/GameState.ts')
    start(3, 0)
    window.game.scene.stop('title')
    window.game.scene.start('game')
  })
  await phone.waitForFunction(() => window.game.scene.getScene('game').court)
  assert.deepEqual(
    await phone.evaluate(() => [...window.game.scene.getScene('game').touch.buttons.keys()]),
    ['left', 'right', 'Space', 'KeyJ', 'KeyK', 'KeyC'],
  )
  await phone.touchscreen.tap(690, 471)
  await phone.waitForTimeout(50)
  assert.equal(await phone.evaluate(() => window.game.scene.getScene('game').hero.mode), 'Dash')
  await phone.waitForTimeout(350)
  const cdp = await mobile.newCDPSession(phone)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: 690, y: 471 }],
  })
  await phone.waitForTimeout(400)
  assert.equal(
    await phone.evaluate(() => window.game.scene.getScene('game').hero.mode),
    'StaffStrike',
  )
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await phone.screenshot({ path: '.playtest/court-mobile.png' })
  await mobile.close()
  assert.deepEqual(errors, [])
  console.log(
    'Court: combo, parry, pulse barriers/illusion/reflection, lanterns, rod, boss phases/attacks/collapse, Chronicle, Level 5 and mobile controls passed.',
  )
} catch (e) {
  console.log(
    await scene(() => {
      const s = window.game.scene.getScene('game')
      return {
        chapter: s.chapter,
        ended: s.ended,
        hero: { x: s.hero?.x, y: s.hero?.y, mode: s.hero?.mode },
        foes: s.foes?.map((e) => ({
          kind: e.kind,
          hp: e.hp,
          phase: e.phase,
          x: e.x,
          y: e.y,
          attack: e.attackKind,
        })),
      }
    }),
  )
  await page.screenshot({ path: '.playtest/court-failure.png' })
  throw e
} finally {
  await browser.close()
  await server.close()
}
