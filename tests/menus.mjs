import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const b = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const server = await createServer({ server: { host: '127.0.0.1', port: 5241 } })
await server.listen()
const url = server.resolvedUrls.local[0] + '?test'
const errors = []
const setup = async (p) => {
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (m) => {
    if (m.type() === 'warning' || m.type() === 'error') {
      console.log(m.text())
      errors.push(m.text())
    }
  })
  p.setDefaultTimeout(4000)
  await p.addInitScript(() => {
    const connect = AudioNode.prototype.connect
    AudioNode.prototype.connect = function (target, ...args) {
      if (target instanceof AudioDestinationNode) {
        const meter = this.context.createAnalyser()
        meter.fftSize = 4096
        connect.call(this, meter)
        window.meter = meter
      }
      return connect.call(this, target, ...args)
    }
  })
  await p.goto(url)
  await p.waitForFunction(
    () => window.game?.scene.isActive('title') || !document.querySelector('#rotate').hidden,
  )
}
const shot = (p, n) => p.screenshot({ path: '.playtest/' + n + '.png' })
const level = async (p, i) =>
  p.waitForFunction((i) => {
    const s = window.game.scene.getScene('game')
    return s.scene.isActive() && s.chapter === i && s.clock > 60
  }, i)
const save = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('ashes-of-misr-save')))
const rms = async (p) =>
  p.evaluate(() => {
    const a = new Float32Array(window.meter.fftSize)
    window.meter.getFloatTimeDomainData(a)
    return Math.sqrt(a.reduce((s, v) => s + v * v, 0) / a.length)
  })
try {
  const p = await b.newPage({ viewport: { width: 960, height: 540 } })
  await setup(p)
  await shot(p, 'startmenu')
  await p.mouse.click(288, 366)
  await p.waitForTimeout(120)
  assert.equal(await save(p), null)
  await p.keyboard.press('Enter')
  await level(p, 0)
  await p.waitForFunction(() => !!document.fullscreenElement)
  console.log('Fullscreen, first chapter OK')
  await p.keyboard.press('f')
  await p.waitForFunction(() => !document.fullscreenElement)
  await p.waitForTimeout(1350)
  const volume = await rms(p)
  assert.ok(volume > 0.001)
  await p.keyboard.press('m')
  await p.waitForTimeout(350)
  assert.ok((await rms(p)) < 0.0001)
  console.log('Music RMS', volume, 'mute OK')
  await p.keyboard.press('m')
  await p.waitForTimeout(500)
  assert.ok((await rms(p)) > 0.0001)
  await p.evaluate(() => {
    const key = 'ashes-of-misr-save'
    localStorage.setItem(
      key,
      JSON.stringify({
        chapter: 3,
        checkpoint: 418,
        cleared: [0],
        unlocked: [0, 1, 3],
        sound: true,
      }),
    )
  })
  await p.reload()
  await p.waitForFunction(() => window.game?.scene.isActive('title'))
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await level(p, 3)
  assert.ok(await p.evaluate(() => window.game.scene.getScene('game').hero.x === 42))
  console.log('Legacy Continue OK')
  await p.reload()
  await p.waitForFunction(() => window.game?.scene.isActive('title'))
  await p.keyboard.press('Enter')
  await p.waitForTimeout(200)
  await shot(p, 'confirm')
  assert.equal((await save(p)).checkpoint, 0)
  await p.keyboard.press('ArrowDown')
  await p.keyboard.press('Enter')
  await level(p, 0)
  assert.deepEqual((await save(p)).cleared, [0])
  console.log('New run reset OK')
  await p.close()
  const m = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  })
  await setup(m)
  await shot(m, 'rotate')
  await m.waitForSelector('#rotate')
  await m.setViewportSize({ width: 844, height: 390 })
  await m.waitForFunction(() => window.game.scene.isActive('title'))
  await m.waitForTimeout(450)
  await m.touchscreen.tap(283, 230)
  await level(m, 0)
  const finger = await m.context().newCDPSession(m)
  const hold = (x, y) =>
    finger.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: 75 + (x * 390) / 180, y: (y * 390) / 180 }],
    })
  const lift = () => finger.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await hold(51, 159)
  await m.waitForFunction(() => window.game.scene.getScene('game').hero.x >= 95)
  await lift()
  await hold(296, 157)
  await m.waitForFunction(() => {
    const s = window.game.scene.getScene('game')
    return s.nile.hidden && s.hero.mode === 'Crouch'
  })
  await shot(m, 'touch-hidden')
  await lift()
  console.log('Touch concealment OK')
  await m.setViewportSize({ width: 390, height: 844 })
  await m.waitForFunction(() => window.game.isPaused)
  const time = () => m.evaluate(() => window.game.scene.getScene('game').clock)
  const t = await time()
  await m.waitForTimeout(250)
  assert.equal(await time(), t)
  await m.setViewportSize({ width: 844, height: 390 })
  await m.waitForTimeout(600)
  assert.ok((await time()) > t)
  await shot(m, 'landscape')
  console.log('Mobile rotate, freeze, resume OK')
  // Continue from the well lantern and use only touch controls in the scene.
  await m.evaluate(() =>
    localStorage.setItem(
      'ashes-of-misr-save',
      JSON.stringify({ chapter: 1, checkpoint: 1000, cleared: [0], unlocked: [0, 1], sound: true }),
    ),
  )
  await m.reload()
  await m.waitForFunction(() => window.game?.scene.isActive('title'))
  await m.keyboard.press('ArrowDown')
  await m.keyboard.press('Enter')
  await level(m, 1)
  assert.deepEqual(
    await m.evaluate(() => [...window.game.scene.getScene('game').touch.buttons.keys()]),
    ['left', 'right', 'Space', 'KeyJ', 'KeyK', 'KeyC'],
  )
  for (const [x, mode] of [
    [296, 'Slash'],
    [264, 'Parry'],
    [233, 'Dash'],
  ]) {
    await hold(x, 157)
    await m.waitForFunction((mode) => window.game.scene.getScene('game').hero.mode === mode, mode)
    await lift()
    await m.waitForFunction(() => window.game.scene.getScene('game').hero.lock === 0)
  }
  await hold(51, 159)
  await m.waitForFunction(() => window.game.scene.getScene('game').madyan.prompt.visible)
  await lift()
  await m.waitForTimeout(400)
  await shot(m, 'touch-well')
  assert.ok(
    await m.evaluate(() => {
      const s = window.game.scene.getScene('game')
      const caption = s.message.list[0].getBounds()
      const dash = s.touch.buttons.get('KeyC').getBounds()
      const right = s.touch.buttons.get('right').getBounds()
      return caption.right + 2 <= dash.left && caption.left >= right.right + 2
    }),
    'The mobile caption must fit between movement and combat buttons',
  )
  const [promptX, promptY] = await m.evaluate(() => {
    const s = window.game.scene.getScene('game')
    return [s.madyan.prompt.x - s.cameras.main.scrollX, s.madyan.prompt.y - s.cameras.main.scrollY]
  })
  await hold(promptX, promptY)
  await m.waitForFunction(() => window.game.scene.getScene('game').madyan.inspected)
  await m.waitForFunction(() => window.game.scene.getScene('game').madyan.opened)
  await lift()
  await shot(m, 'touch-spring')
  console.log('Mobile slash, parry, dash and well interaction OK')
  assert.deepEqual(errors, [])
} finally {
  await b.close()
  await server.close()
}
