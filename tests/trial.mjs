import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 5257, hmr: false } })
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const page = await browser.newPage({
  viewport: { width: 960, height: 540 },
  reducedMotion: 'reduce',
  hasTouch: true,
})
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
const title = () => page.waitForFunction(() => window.game?.scene.isActive('title'))
try {
  await page.goto(server.resolvedUrls.local[0] + '?test')
  await title()
  await page.evaluate(async () => {
    const { state, persist } = await import('/src/state/GameState.ts')
    state.scrolls = [1, 4, 10]
    persist()
  })
  await page.touchscreen.tap(288, 510)
  for (const key of [
    'ArrowRight',
    'ArrowDown',
    'ArrowDown',
    'Enter',
    'ArrowDown',
    'Enter',
    'ArrowDown',
    'Enter',
    'ArrowDown',
    'Enter',
    'Escape',
  ])
    await page.keyboard.press(key)
  await page.reload()
  await title()
  assert.deepEqual(
    await page.evaluate(async () => {
      const { state } = await import('/src/state/GameState.ts')
      return [state.difficulty, state.reducedMotion, state.equipped]
    }),
    [2, true, [0, 1]],
  )
  const play = async (chapter, checkpoint, approach) => {
    await page.evaluate(
      async (args) => {
        const { start } = await import('/src/state/GameState.ts')
        start(...args)
        const m = window.game.scene
        if (m.isActive('title')) m.getScene('title').scene.start('game')
        else m.getScene('game').scene.restart({ retry: true })
      },
      [chapter, checkpoint, approach],
    )
    await page.waitForFunction(
      ([c, a]) => {
        const s = window.game.scene.getScene('game')
        return s.chapter === c && s.approach === a && s.clock > 50
      },
      [chapter, approach],
    )
  }
  await play(3, 0, false)
  await page.evaluate(async () => {
    const s = window.game.scene.getScene('game'),
      p = s.hero
    const { state } = await import('/src/state/GameState.ts')
    const check = (ok, msg) => {
      if (!ok) throw Error(msg)
    }
    const find = (kind) => s.foes.find((e) => e.kind === kind)
    check(p.hp === 4 && p.charges === 2, 'Trial resources')
    p.command('KeyC')
    p.tick(940, 940)
    check(p.charges === 2, 'Sandals recharge')
    const shield = find('shield')
    state.equipped = [3]
    shield.damage(3, 1, true)
    check(shield.broken && shield.hp === shield.maxHp, 'Bracer breaks guard')
    shield.damage(1, 1, false)
    check(!shield.broken && shield.hp === shield.maxHp - 4, 'Punish')
    const archer = find('archer')
    p.body.reset(archer.x - 140, 140)
    state.equipped = [0]
    archer.tick(16, 16)
    check(archer.phase === 'patrol', 'Reed Band limits detection')
    state.equipped = []
    archer.tick(16, 32)
    check(archer.phase === 'windup', 'Archer detects an exposed player')
    p.body.reset(archer.x - 80, 140)
    archer.tick(16, 16)
    archer.tick(1000, 1016)
    check(
      s.snakes.some((n) => n.arrowSlope !== undefined),
      'Archer shot',
    )
    p.command('KeyK')
    s.arrow(p.x + 3, p.y - 10, p.x, p.y - 10)
    s.projectiles(16)
    check(p.parries === 1 && s.snakes.at(-1).reflected, 'Arrow reflection')
    const axe = find('executioner')
    p.body.reset(axe.x - 24, 140)
    p.invuln = 0
    axe.tick(16, 16)
    axe.tick(1100, 1116)
    axe.tick(16, 1132)
    check(p.hp === 2 && p.parries === 1, 'Unblockable axe')
    const boss = find('champion')
    s.court.enterArena(boss)
    check(!s.freeze && !s.cameras.main.shakeEffect.isRunning, 'Reduced motion')
    check(
      s.children.list.some((o) => o.text === 'BROKEN'),
      'Break cue',
    )
    check(boss.stage === 1, 'Opening')
    boss.damage(30, 1, false)
    check(boss.stage === 2, 'Mirages')
    boss.damage(25, 1, false)
    check(boss.stage === 3, 'Final phase')
    state.reducedMotion = false
    s.impact(p.x, p.y, true)
    check(s.freeze > 0 && s.cameras.main.shakeEffect.isRunning, 'Full combat feedback')
    state.reducedMotion = true
  })
  for (const [chapter, checkpoint, kind] of [
    [1, 1258, 'warden'],
    [3, 1325, 'marshal'],
  ]) {
    await play(chapter, checkpoint, true)
    assert.deepEqual(
      await page.evaluate(() => {
        const s = window.game.scene.getScene('game'),
          e = s.foes.find((f) => f.mini)
        s.hero.body.reset(e.x - 25, e.y)
        e.hp = Math.floor(e.hp / 2)
        e.tick(16, 16)
        e.tick(1000, 1016)
        e.tick(270, 1286)
        return [e.kind, e.phase, s.snakes.some((n) => n.wave)]
      }),
      [kind, 'windup', kind === 'marshal'],
    )
  }
  await play(2, 0, false)
  assert.deepEqual(
    await page.evaluate(async () => {
      const { state } = await import('/src/state/GameState.ts')
      const s = window.game.scene.getScene('game'),
        h = s.hazards.list[0]
      s.hero.body.reset(h.x, h.y)
      const results = []
      for (const gear of [[2], []]) {
        state.equipped = gear
        h.phase = 'idle'
        for (let i = 0; i < 80; i++) s.hazards.tick(16)
        results.push(s.hero.charges, s.hero.hp)
      }
      return results
    }),
    [2, 4, 1, 4],
  )
  await play(4, 0, false)
  assert.deepEqual(
    await page.evaluate(async () => {
      const { state } = await import('/src/state/GameState.ts')
      const s = window.game.scene.getScene('game'),
        h = s.hazards.list[0]
      s.hero.body.reset(h.x, h.y)
      state.equipped = [4]
      s.hazards.tick(16)
      const phase = h.phase
      s.hazards.tick(800)
      return [phase, h.phase, s.sea.stumble, s.hero.hp, s.cameras.main.flashEffect.isRunning]
    }),
    ['warn', 'active', 180, 4, false],
  )
  await play(0, 0, false)
  assert.deepEqual(
    await page.evaluate(() => {
      const s = window.game.scene.getScene('game'),
        h = s.hazards.list[0]
      s.hero.body.reset(h.x, h.y)
      s.hazards.tick(16)
      const before = s.hero.hp
      s.hazards.tick(660)
      s.hazards.tick(640)
      return [before, s.hero.hp, h.phase]
    }),
    [4, 3, 'cool'],
  )
  // Play from the last lantern with ordinary movement, parries and slashes.
  await play(3, 1650, false)
  const duel = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const s = window.game.scene.getScene('game'),
          p = s.hero,
          boss = s.foes.at(-1)
        const stages = new Set()
        function fight() {
          if (s.ended || s.clock > 50000) {
            s.events.off('postupdate', fight)
            resolve({ stages: [...stages], hp: p.hp, boss: boss.hp, parries: p.parries })
            return
          }
          if (s.freeze || p.lock) return
          if (s.gates.some((g) => g.wall.active)) return p.command('KeyL')
          stages.add(boss.stage)
          const dx = boss.x - p.x
          p.keys.D.isDown = dx > 18 || (p.facing < 0 && dx > 0)
          p.keys.A.isDown = dx < -18 || (p.facing > 0 && dx < 0)
          if (boss.phase === 'windup' && boss.timer < 310) {
            if (boss.timer < 70) p.command('KeyK')
          } else if (Math.abs(dx) < 30 && Math.abs(boss.y - p.y) < 24 && Math.sign(dx) === p.facing)
            p.command('KeyJ')
        }
        s.events.on('postupdate', fight)
      }),
  )
  console.log('Trial duel', duel)
  assert.deepEqual(duel.stages, [1, 2, 3])
  assert.ok(duel.hp > 0 && duel.boss === 0 && duel.parries > 0)
  assert.deepEqual(errors, [])
  console.log('Trial checks passed')
} finally {
  await browser.close()
  await server.close()
}
