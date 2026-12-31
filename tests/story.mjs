import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 5255 } })
await server.listen()
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, hasTouch: true })
const errors = []
page.on('pageerror', (e) => {
  errors.push(String(e))
  console.error(e)
})
page.setDefaultTimeout(6000)
const wait = (condition) =>
  page.waitForFunction(
    `(()=>{const s=window.game.scene.getScene('game');return s.scene.isActive() && (${condition})})()`,
  )
try {
  await page.goto(server.resolvedUrls.local[0] + '?test')
  await page.waitForFunction(() => window.game?.scene.isActive('title'))
  for (let chapter = 0; chapter < 5; chapter++) {
    await page.evaluate(async (i) => {
      const { start } = await import('/src/state/GameState.ts')
      start(i)
      const manager = window.game.scene
      manager.stop('title')
      if (manager.isActive('game')) manager.getScene('game').scene.restart({})
      else manager.start('game')
    }, chapter)
    await wait(`s.chapter===${chapter} && s.locked && s.physics.world.isPaused`)
    await page.keyboard.down('d')
    await page.waitForTimeout(850)
    await page.keyboard.up('d')
    assert.equal(await page.evaluate(() => window.game.scene.getScene('game').hero.x), 42)
    await page.screenshot({ path: `.playtest/card${chapter}.png` })
    await wait('!s.locked && s.hero.body.blocked.down')
    if (chapter === 3) {
      await page.keyboard.press('Escape')
      await wait('s.paused && s.menu')
      await page.mouse.click(480, 325)
      await wait('!s.paused && s.clock>150')
      assert.equal(
        await page.evaluate(() => window.game.scene.getScene('game').hero.mode),
        'Idle',
        'Clicking Resume must not attack',
      )
      await page.mouse.click(420, 200)
      await wait("s.hero.mode==='Slash'")
      await wait('!s.hero.lock')
    }
    for (let index = 0; index < 3; index++) {
      if (index === 2) {
        await page.evaluate(async () => {
          const s = window.game.scene.getScene('game')
          const { start } = await import('/src/state/GameState.ts')
          start(s.chapter, 0)
          s.scene.restart({})
        })
        await wait('!s.approach && s.clock>10')
      }
      await page.evaluate((i) => {
        const s = window.game.scene.getScene('game'),
          site = s.story.sites[i]
        s.hero.body.reset(site.x, site.y - 1)
        s.cameras.main.setScroll(site.x - 115, site.y - 115)
        if (s.sea) s.sea.chase = site.x - 160
      }, index)
      await wait(`s.story.nearby===${index}`)
      if (chapter === 2 && index === 2) {
        await page.screenshot({ path: '.playtest/tuwa-scroll.png' })
        assert.equal(
          await page.evaluate(() => window.game.scene.getScene('game').tuwa.hint.visible),
          false,
          'Brace and Read prompts overlap',
        )
      }
      if (index === 0) {
        const [x, y] = await page.evaluate(() => {
          const s = window.game.scene.getScene('game'),
            cam = s.cameras.main,
            site = s.story.sites[0]
          return [(site.x - cam.scrollX) * 3, (site.y - 20 - cam.scrollY) * 3]
        })
        await page.touchscreen.tap(x, y)
      } else await page.keyboard.press('e')
      await wait('s.story.modal && s.physics.world.isPaused && s.time.paused')
      const clock = await page.evaluate(() => window.game.scene.getScene('game').clock)
      await page.keyboard.press('Escape')
      await wait('!s.story.modal && !s.physics.world.isPaused')
      await page.keyboard.press('e')
      await wait('s.story.modal')
      const pausedAt = await page.evaluate(() => window.game.scene.getScene('game').clock)
      assert.ok(pausedAt >= clock)
      await page.waitForTimeout(120)
      assert.equal(await page.evaluate(() => window.game.scene.getScene('game').clock), pausedAt)
      await page.touchscreen.tap(480, 426)
      await wait('!s.story.modal && !s.physics.world.isPaused')
    }
    console.log('Title, touch and three scrolls:', chapter + 1)
  }
  await page.reload()
  await page.waitForFunction(() => window.game?.scene.isActive('title'))
  assert.deepEqual(
    await page.evaluate(async () => (await import('/src/state/GameState.ts')).state.scrolls),
    Array.from({ length: 15 }, (_, i) => i),
  )
  await page.evaluate(() => window.game.scene.getScene('title').scene.start('chronicles'))
  await page.waitForFunction(() => window.game.scene.isActive('chronicles'))
  await page.keyboard.press('1')
  await page.waitForFunction(() =>
    window.game.scene
      .getScene('chronicles')
      .children.list.some((c) => c.list?.some((o) => o.text === 'The Decree')),
  )
  await page.touchscreen.tap(480, 426)
  await page.keyboard.press('ArrowRight')
  await page.touchscreen.tap(480, 447)
  await page.waitForFunction(() =>
    window.game.scene
      .getScene('chronicles')
      .children.list.some((c) => c.list?.some((o) => o.text === 'The Eastern Road')),
  )
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
