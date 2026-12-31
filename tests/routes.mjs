import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

// Run from each chapter entrance to its midpoint with ordinary player actions.
// Jump positions are in design units; no body resets, damage overrides or skips.
const jumps = [
  [306, 425, 580, 640, 695, 802, 884, 968, 1100, 1244, 1339, 1445],
  [335, 460, 654, 730, 806, 919, 1004, 1107, 1218, 1429, 1536],
  [285, 380, 474, 540, 596, 697, 794, 904, 995],
  [396, 514, 758, 845, 926, 1058, 1174, 1285, 1546, 1673, 1785],
  [375, 495, 698, 792, 966, 1078, 1159, 1281, 1432, 1544, 1715, 1815, 1923, 2169, 2280],
]
const lowerJumps = [
  [306, 425, 580, 855, 968, 1100, 1244, 1339, 1445],
  [335, 460, 654, 1010, 1107, 1218, 1429, 1536],
  [285, 380, 474, 725, 814, 904, 995],
  [396, 514, 758, 1174, 1285, 1546, 1673, 1785],
  [375, 495, 698, 792, 966, 1432, 1544, 1715, 1815, 1923, 2169, 2280],
]
const server = await createServer({ server: { host: '127.0.0.1', port: 5256, hmr: false } })
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
async function run(chapter, upper) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.stack))
  try {
    await page.goto(server.resolvedUrls.local[0] + '?test')
    await page.waitForFunction(() => window.game?.scene.isActive('title'))
    await page.evaluate(
      async ([i, mode]) => {
        const { start, modes, state } = await import('/src/state/GameState.ts')
        if (!modes.includes(mode)) throw Error(`Unknown difficulty: ${mode}`)
        state.difficulty = modes.indexOf(mode)
        start(i)
        window.game.scene.getScene('title').scene.start('game')
      },
      [chapter, process.argv[2] ?? 'Standard'],
    )
    await page.waitForFunction(() => window.game.scene.getScene('game').clock > 50)
    await page.keyboard.down('d')
    const report = await page.evaluate(
      async (launches) => {
        const { state } = await import('/src/state/GameState.ts')
        const s = window.game.scene.getScene('game'),
          p = s.hero
        const history = [],
          sites = new Set(),
          checkpoints = new Set()
        let last = 0,
          echo = false
        return new Promise((resolve) => {
          const end = (reason) =>
            resolve({
              reason,
              hp: p.hp,
              clock: s.clock,
              enemies: s.foes.filter((e) => e.active).map((e) => [e.kind, e.x, e.hp, e.phase]),
              x: Math.round(p.x),
              y: Math.round(p.y),
              history,
              sites: [...sites],
              checkpoints: [...checkpoints],
              echo,
            })
          s.events.once('shutdown', () => {
            s.events.off('postupdate', drive)
            end(state.approach ? 'reset' : 'crossed')
          })
          function drive() {
            if (s.ended || s.clock > 60000) return end('stopped')
            if (s.busy || s.freeze) return
            if (s.story.nearby >= 0) sites.add(s.story.nearby)
            if (s.story.heard) echo = true
            if (state.checkpoint) checkpoints.add(state.checkpoint)
            if (!p.body.blocked.down || p.lock) return
            const boss = s.foes.find((e) => e.mini && e.active && Math.abs(e.x - p.x) < 80)
            p.keys.A.isDown = !!boss && boss.x < p.x - 5
            p.keys.D.isDown = !p.keys.A.isDown
            if (boss && Math.abs(boss.x - p.x) < 32) {
              if (boss.phase === 'windup') {
                if (boss.timer < 65) p.command('KeyK')
              } else if (boss.phase !== 'attack') p.command('KeyJ')
              return
            }
            const threat = s.foes.find(
              (e) => e.active && Math.abs(e.y - p.y) < 24 && e.x >= p.x - 4 && e.x - p.x < 40,
            )
            if (
              threat &&
              threat.phase === 'windup' &&
              threat.kind !== 'executioner' &&
              threat.timer < 70 &&
              p.parryCooldown <= 0
            ) {
              p.command('KeyK')
              return
            }
            if (
              s.gates.some((g) => g.wall.active && Math.abs(g.wall.x - p.x) < 55) ||
              s.foes.some((e) => e.active && e.kind === 'sorcerer' && Math.abs(e.x - p.x) < 52)
            )
              p.command('KeyL')
            else if (
              s.foes.some(
                (e) => e.active && Math.abs(e.y - p.y) < 20 && e.x >= p.x - 4 && e.x - p.x < 28,
              )
            )
              p.command('KeyJ')
            else if (p.x >= launches[0] && s.clock - last > 400) {
              launches.shift()
              history.push([Math.round(p.x), Math.round(p.y)])
              last = s.clock
              p.command('Space')
            }
          }
          s.events.on('postupdate', drive)
        })
      },
      (upper ? jumps : lowerJumps)[chapter],
    )
    console.log(
      `Chapter ${chapter + 1} ${upper ? 'upper' : 'lower'}`,
      report.reason === 'crossed' ? report.reason : report,
    )
    assert.equal(report.reason, 'crossed')
    assert.deepEqual(report.sites, upper ? [0, 1] : [0])
    assert.ok(report.echo)
    assert.equal(report.checkpoints.length, 2)
    await page.waitForFunction(() => !window.game.scene.getScene('game').approach)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
try {
  const results = []
  for (const upper of [true, false])
    results.push(...(await Promise.allSettled(jumps.map((_, chapter) => run(chapter, upper)))))
  for (const result of results) if (result.status === 'rejected') throw result.reason
  console.log('All routes passed')
} finally {
  await browser.close()
  await server.close()
}
