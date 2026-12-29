import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ server: { port: 5225, host: '127.0.0.1' } })
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const page = await browser.newPage({ viewport: { width: 960, height: 540 } }),
  errors = []
page.on('pageerror', (e) => {
  errors.push(e)
  console.error(e)
})
page.on('console', (m) => {
  if (['error', 'warning'].includes(m.type())) {
    errors.push(m.text())
    console.log(m.text())
  }
})
const press = async (k) => {
    await page.keyboard.press(k)
    await page.waitForTimeout(35)
  },
  down = (k) => page.keyboard.down(k),
  up = (k) => page.keyboard.up(k)
const shot = (name) => page.screenshot({ path: `.playtest/${name}.png` })
const read = () =>
  page.evaluate(() => {
    const s = window.game.scene.getScene('game'),
      p = s.hero
    return {
      paused: s.paused,
      isPaused: s.physics.world.isPaused,
      time: s.time.now,
      down: p.keys.D.isDown,
      x: p.x,
      y: p.y,
      v: p.body.velocity.y,
      hp: p.hp,
      mode: p.mode,
      parries: p.parries,
      foes: s.foes.map((e) => [e.kind, e.x, e.hp, e.phase, Math.round(e.timer)]),
      ended: s.ended,
      won: s.victory,
      captions: s.shown,
      clock: s.clock,
      save: localStorage.getItem('ashes-of-misr-save'),
    }
  })
const wait = async (condition, timeout = 5000) => {
  await page.waitForFunction(
    `(()=>{const s=window.game.scene.getScene('game'),p=s.hero;return (s.scene.isActive()&&p&&(${condition}))})()`,
    null,
    { timeout },
  )
}
async function move(x, dir = 'd') {
  await down(dir)
  await wait(`p.x${dir === 'd' ? '>=' : '<='}${x}`)
  await up(dir)
}
async function leap(x, to, dir = 'd') {
  await down(dir)
  await wait(`p.body.blocked.down && p.x${dir === 'd' ? '>=' : '<='}${x}`)
  await press('Space')
  await wait(`p.x${dir === 'd' ? '>=' : '<='}${to}`)
  await up(dir)
  await wait('p.body.blocked.down')
  console.log('Landed', Math.round((await read()).x), Math.round((await read()).y))
}
async function fight(i, parry = false) {
  const foe = `s.foes[${i}]`
  await down('d')
  await wait(`${foe}.x-p.x<22`)
  await up('d')
  if (parry) {
    await wait(`${foe}.phase==='windup'&&${foe}.timer<108`)
    await press('k')
    await wait('p.parries>0')
    await shot('parry')
  }
  for (let j = 0; j < 35; j++) {
    const r = await read(),
      enemy = r.foes[i]
    if (!enemy[2]) {
      console.log('Defeated', enemy[0], r.hp, 'health,', r.parries, 'parries')
      return
    }
    const dx = enemy[1] - r.x
    if (Math.abs(dx) > 22) {
      const dir = dx > 0 ? 'd' : 'a'
      await down(dir)
      await wait(`Math.abs(${foe}.x-p.x)<21 || !${foe}.active`)
      await up(dir)
    }
    if (enemy[3] === 'windup' && enemy[4] < 170 && r.mode !== 'Slash') {
      await press('k')
    } else await press('j')
    await page.waitForTimeout(127)
  }
  throw Error('fight timed out')
}
const title = () => page.waitForFunction(() => window.game?.scene.isActive('title'))
async function level(i) {
  await title()
  await page.waitForTimeout(150)
  await press('ArrowUp')
  await press('Enter')
  const from = await page.evaluate(
    () => JSON.parse(localStorage.getItem('ashes-of-misr-save') || '{"chapter":0}').chapter,
  )
  for (let j = 0; j < (i - from + 6) % 6; j++) await press('ArrowDown')
  await press('Enter')
  await wait(`s.scene.isActive()&&s.chapter===${i}&&s.clock>100`)
  await shot('chapter' + (i + 1))
}
async function start() {
  await page.goto(server.resolvedUrls.local[0] + '?test')
  await title()
}
async function court() {
  await level(3)
  await wait('s.scene.isActive()&&s.clock>100')
  assert.deepEqual(
    await page.evaluate(() => [window.game.canvas.width, window.game.canvas.height]),
    [640, 360],
  )
  assert.deepEqual(
    await page.evaluate(() => {
      const p = window.game.scene.getScene('game').hero
      return [p.body.width, p.body.height]
    }),
    [10, 21],
  )
  await press('Escape')
  await wait('s.paused')
  await shot('pause')
  await page.waitForTimeout(150)
  await press('Escape')
  await wait('!s.paused')
  await page.waitForTimeout(160)
  await fight(0, true)
  await leap(275, 336)
  await leap(365, 434)
  await move(507)
  await wait('p.lock<=0')
  await press('l')
  await fight(1)
  await move(592)
  await wait('p.lock<=0&&p.relic<=0')
  await press('l')
  await wait('!s.gates[0].wall.active')
  await leap(646, 701)
  await leap(748, 805)
  await leap(835, 891)
  await fight(2)
  await leap(1048, 1112)
  await move(1190)
  await shot('boss')
  await fight(3)
  const result = await read()
  assert.equal(result.won, true)
  assert.equal(result.captions, 3)
  assert.ok(result.parries > 0)
  const save = JSON.parse(result.save)
  assert.ok(save.cleared.includes(3) && save.unlocked.includes(4))
  await wait('s.menu')
  await shot('complete')
  await page.reload()
  await title()
  await press('ArrowDown')
  await press('ArrowDown')
  await press('Enter')
  await page.waitForFunction(() => window.game.scene.isActive('chronicles'))
  await page.waitForTimeout(120)
  await shot('chronicles')
  assert.ok(
    await page.evaluate(() =>
      window.game.scene
        .getScene('chronicles')
        .children.list.some((o) => o.list?.some((c) => c.texture?.key.includes('The court summoned'))),
    ),
  )
  await press('Escape')
  console.log('Verified court and persisted chronicle')
}

async function clear(i) {
  await level(i)
  if (i === 0) {
    await move(96)
    await down('s')
    await wait("s.nile.hidden && p.mode==='Crouch'")
    await page.waitForTimeout(1000)
    await shot('hidden')
    await up('s')
    await wait("s.nile.hidden&&p.mode==='Idle'")
    await press('j')
    assert.notEqual((await read()).mode, 'Slash')
    await leap(160, 221)
    await leap(289, 351)
    await move(447)
    await wait('s.nile.hidden')
    await shot('reeds')
    await wait('s.nile.covered&&s.nile.hidden', 13000)
    assert.equal((await read()).hp, 6)
    await shot('hiding')
    await move(475)
    await wait('s.nile.alarms>0', 14000)
    await shot('detected')
    await wait('p.hp===5',17000)
    await down('d')
    await wait('s.nile.busy')
    await up('d')
    await wait('!s.nile.busy && p.x===413 && p.body.blocked.down')
    assert.equal(JSON.parse((await read()).save).checkpoint, 400)
    console.log('Verified alarm, volley, splash and dry checkpoint')
    await leap(497, 556)
    await leap(596, 667)
    await move(686)
    await wait('s.nile.prompt.visible')
    await press('e')
    await wait('s.nile.inspected')
    await page.waitForTimeout(370)
    await shot('relic')
    await leap(727, 787)
    await leap(849, 914)
    await move(940)
    await wait('s.shown===2')
    await page.waitForTimeout(340)
    await shot('aqueduct')
    await leap(975, 1020)
    await leap(1054, 1106)
    await leap(1143, 1193)
    await leap(1218, 1269)
    await leap(1312, 1367)
    await move(1439)
    await wait('s.shown===3')
    await page.waitForTimeout(1200)
    await shot('palace')
    await wait('s.victory', 6000)
    const result = await read()
    const save = JSON.parse(result.save)
    assert.ok(save.cleared.includes(0) && save.unlocked.includes(1) && save.chapter === 1)
    await wait('s.menu')
    await press('c')
    await page.waitForFunction(() => window.game.scene.isActive('chronicles'))
    await page.waitForTimeout(160)
    await shot('nile-codex')
    assert.ok(
      await page.evaluate(() =>
        window.game.scene
          .getScene('chronicles')
          .children.list.some((o) => o.list?.some((c) => c.texture?.key.includes('sought his end.'))),
      ),
    )
    await press('Escape')
    await title()
    await press('ArrowDown')
    await press('Enter')
    await wait('s.chapter===1&&s.clock>150')
    await press('Escape')
    await press('q')
    await title()
    console.log('Verified chapter 1 and chapter 2 continuation')
    return
  }
  if (i === 1) {
    await fight(0)
    await leap(253, 311)
    await leap(374, 440)
    await down('d')
    await wait('s.weather.block.x>=640', 7000)
    await press('Space')
    await wait('p.x>=638')
    await up('d')
    await wait('p.body.blocked.down')
    assert.equal((await read()).y, 112)
    await leap(631, 680)
    await fight(1)
  }
  if (i === 2) {
    for (const [a, b] of [
      [114, 157],
      [197, 242],
      [275, 318],
      [358, 401],
      [433, 479],
      [509, 555],
      [586, 636],
    ])
      await leap(a, b)
    await leap(624, 574, 'a')
    await leap(584, 636)
    await move(685)
    await press('l')
    await wait('!s.gates[0].wall.active')
  }
  if (i === 4) {
    for (const [a, b] of [
      [194, 255],
      [356, 419],
      [534, 594],
      [666, 724],
      [836, 903],
      [1015, 1074],
      [1150, 1210],
    ])
      await leap(a, b)
  }
  await down('d')
  await wait('s.victory')
  await up('d')
  await wait('s.menu')
  console.log('Verified chapter', i + 1)
  await press('Escape')
  await title()
}
try {
  await start()
  if (!process.argv[2] || ['court', 'all', '4'].includes(process.argv[2])) await court()
  for (const i of [0, 1, 2, 4])
    if (process.argv[2] === 'all' || process.argv[2] === String(i + 1)) await clear(i)
  assert.deepEqual(errors, [])
} catch (e) {
  console.log(await read().catch(() => null))
  await shot('fail' + process.argv[2])
  throw e
} finally {
  await browser.close()
  await server.close()
}
