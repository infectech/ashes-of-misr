import Phaser from 'phaser'
import { basalt, valleyBackdrop } from '../art/Tuwa'
import { image } from '../art/Finish'
import { label } from '../art/Font'
import { tuwa, valley, type Floor } from '../levels/levelData'
import { start, state, finish, unlockStaff } from '../state/GameState'
import { mountain, sound } from '../utils/AudioSynth'
import type { GameScene } from './GameScene'

export class Tuwa {
  busy = false
  gust = 0
  push = 0
  sheltered = false
  awakened = false
  inspected = false
  zone = -1
  private opening = false
  private threshold = false
  private ridges: Phaser.GameObjects.Image[]
  private weather: Phaser.GameObjects.Graphics
  private mist: Phaser.GameObjects.Graphics
  private rays: Phaser.GameObjects.Graphics
  private fire: Phaser.GameObjects.Graphics
  private cloak: Phaser.GameObjects.Graphics
  private halo: Phaser.GameObjects.Image
  private beacon: Phaser.GameObjects.Image
  private prompt: Phaser.GameObjects.Container
  private zoneLabel: Phaser.GameObjects.Image
  private hint: Phaser.GameObjects.Image
  private windbreaks: { x: number; y: number }[] = []
  private lamps: { x: number; y: number; halo: Phaser.GameObjects.Image }[] = []
  private weak: {
    obj: Phaser.GameObjects.Image
    body: Phaser.Physics.Arcade.StaticBody
    floor: Floor
    held: number
    restore: number
  }[] = []
  constructor(public s: GameScene) {
    this.ridges = valleyBackdrop(s)
    this.weather = s.add.graphics().setScrollFactor(0).setDepth(17)
    this.mist = s.add.graphics().setScrollFactor(0).setDepth(-15)
    this.rays = s.add.graphics().setScrollFactor(0).setDepth(6).setBlendMode(Phaser.BlendModes.ADD)
    this.fire = s.add.graphics().setDepth(8)
    this.cloak = s.add.graphics().setDepth(11)
    this.halo = image(s, tuwa.flame.x, tuwa.flame.y - 18, 'tuwa-halo')
      .setDepth(7)
      .setBlendMode(Phaser.BlendModes.ADD)
    // The same distant flame guides the lower ascent; it merges with the world-space fire at the top.
    this.beacon = image(s, 285, 32, 'tuwa-beacon')
      .setScale(0.22)
      .setScrollFactor(0)
      .setDepth(-18)
      .setBlendMode(Phaser.BlendModes.ADD)
    const solids = s.physics.add.staticGroup()
    valley.floors.forEach((floor) => {
      const [x, y, w, weak] = floor,
        obj = basalt(s, floor)
      solids.add(obj)
      const body = obj.body as Phaser.Physics.Arcade.StaticBody
      // Only the upper surface collides; ledge undersides never block a jump.
      body.setSize(w, 7).setOffset(0, 0)
      body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false
      if (weak) this.weak.push({ obj, body, floor, held: 0, restore: 0 })
      if (!weak && w >= 74 && y > 175) {
        const bx = x + 60
        this.windbreaks.push({ x: bx, y })
        const rock = s.add.graphics().setDepth(5)
        rock.fillStyle(0x14131a).fillPoints(
          [
            { x: bx - 13, y },
            { x: bx - 11, y: y - 16 },
            { x: bx - 3, y: y - 24 },
            { x: bx + 9, y: y - 18 },
            { x: bx + 12, y },
          ],
          true,
        )
        rock
          .lineStyle(1, y < 350 ? 0x9b7844 : 0x3a4659)
          .lineBetween(bx - 11, y - 16, bx - 3, y - 24)
          .lineBetween(bx - 3, y - 24, bx + 9, y - 18)
        rock.lineStyle(1, 0x292b36).lineBetween(bx - 2, y - 19, bx + 3, y - 3)
      }
      const detail = s.add.graphics().setDepth(5)
      if (tuwa.checkpoints.includes(x)) {
        detail
          .fillStyle(0x303442)
          .fillRect(x + 9, y - 18, 8, 18)
          .fillRect(x + 6, y - 20, 14, 3)
        detail.fillStyle(0x14131a).fillRect(x + 11, y - 15, 4, 6)
        detail.fillStyle(0xe8a848).fillRect(x + 12, y - 14, 2, 4)
        this.lamps.push({
          x,
          y,
          halo: image(s, x + 13, y - 12, 'tuwa-halo')
            .setScale(0.2)
            .setDepth(6)
            .setBlendMode(Phaser.BlendModes.ADD),
        })
      } else if (w > 60) {
        const u = x + w - 13
        detail
          .lineStyle(0.7, 0x59504a)
          .lineBetween(u, y, u - 4, y - 12)
          .lineBetween(u - 2, y - 5, u - 9, y - 10)
          .lineBetween(u - 3, y - 8, u + 1, y - 14)
        for (let i = 0; i < 3; i++)
          detail
            .fillStyle(i % 2 ? 0x3a4659 : 0x282934)
            .fillRect(x + 8 + i * 2, y - 2 - i * 3, 10 - i * 3, 3)
      }
    })
    s.physics.add.collider(s.hero, solids)
    const staff = s.add.graphics().setDepth(8),
      { x, y } = tuwa.landmark
    staff
      .lineStyle(1.5, 0xbba37b)
      .lineBetween(x, y - 1, x + 3, y - 24)
      .lineBetween(x + 3, y - 24, x + 7, y - 26)
      .lineBetween(x + 7, y - 26, x + 9, y - 22)
    const text = label(
      s,
      0,
      -4,
      s.touch ? 'Tap: inspect the staff' : "[E] The Shepherd's Staff",
      '#fff1d0',
    )
      .setScrollFactor(1)
      .setScale(0.39)
    this.prompt = s.add
      .container(x, y - 39, [
        s.add.rectangle(0, 0, 128, 14, 0x14131a, 0.92).setStrokeStyle(0.5, 0xe8a848),
        text,
      ])
      .setDepth(23)
      .setSize(128, 20)
      .setInteractive()
      .setVisible(false)
    this.prompt.on(
      'pointerdown',
      (_p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation()
        this.inspect()
      },
    )
    this.zoneLabel = label(s, 160, 33, '', '#9eafc5')
      .setScrollFactor(0)
      .setDepth(101)
      .setScale(0.45)
    this.hint = label(
      s,
      160,
      47,
      s.touch
        ? 'Hold brace beside stone against the wind'
        : 'S / DOWN  Brace behind stone     SPACE  Jump     C  Dash',
      '#d4c9af',
    )
      .setScrollFactor(0)
      .setDepth(101)
      .setScale(0.35)
    this.opening = s.hero.y < 550
    this.threshold = s.hero.y < 175
    s.events.once('shutdown', () => mountain(null))
  }
  inspect() {
    if (!this.prompt.visible || this.s.paused || this.s.ended || this.busy) return
    this.inspected = true
    sound('chime')
    this.s.caption(tuwa.landmark.name + '\n' + tuwa.landmark.text, 4700)
  }
  private collect() {
    const s = this.s
    this.awakened = true
    unlockStaff()
    finish(2)
    s.shown = 3
    s.caption(valley.captions[2][1], 4500)
    sound('pulse')
    s.cameras.main.flash(1100, 232, 168, 72, false)
    s.touch?.buttons.get('KeyL')?.setVisible(true)
    s.tweens.add({
      targets: s.hud.health,
      alpha: 0.45,
      duration: 240,
      yoyo: true,
      repeat: 4,
    })
    const ring = s.add
      .circle(s.hero.x, s.hero.y - 12, 5, 0xe8a848, 0.25)
      .setStrokeStyle(1, 0xfff1d0)
      .setDepth(16)
    s.tweens.add({
      targets: ring,
      scale: 28,
      alpha: 0,
      duration: 1800,
      onComplete: () => ring.destroy(),
    })
    this.hint.setVisible(false)
    // Leave a few solemn seconds to try the newly awakened pulse before the chapter transition.
    s.time.delayedCall(5700, () => {
      this.busy = true
      s.touch?.reset()
      s.physics.pause()
      s.cameras.main.fadeOut(1200, 14, 12, 20)
      s.cameras.main.once('camerafadeoutcomplete', () => s.scene.restart({ splash: true }))
    })
  }
  tick(t: number, dt: number) {
    const s = this.s,
      p = s.hero,
      on = p.body.blocked.down || p.body.touching.down
    const zone = p.y > 550 ? 0 : p.y > 350 ? 1 : p.y > 175 ? 2 : 3
    if (zone !== this.zone) {
      this.zone = zone
      this.zoneLabel.destroy()
      this.zoneLabel = label(s, 160, 33, tuwa.zones[zone], '#b7bdc7')
        .setScrollFactor(0)
        .setDepth(101)
        .setScale(0.45)
    }
    if (!this.opening && t > 1800) {
      this.opening = true
      s.shown = 1
      s.caption(valley.captions[0][1], 4700)
    }
    if (!this.threshold && zone >= 2) {
      this.threshold = true
      s.shown = 2
      s.caption(valley.captions[1][1], 4700)
    }
    const calm = 1 - Phaser.Math.SmoothStep(p.y, 175, 350)
    this.gust =
      (zone >= 2 ? 0.16 * (1 - calm) : 1 + zone * 0.3) * Math.max(0, Math.sin(t / 1050)) ** 2
    this.sheltered =
      on &&
      !!p.crouching &&
      this.windbreaks.some((b) => Math.abs(p.y - b.y) < 3 && p.x <= b.x - 8 && p.x > b.x - 36)
    this.push = this.sheltered ? 0 : this.gust * (on ? 24 : 33) * (p.crouching ? 0.3 : 1)
    mountain({ wind: (1 - calm) * (0.3 + this.gust * 0.5), hum: calm * 0.025 })
    this.hint.setVisible(!this.awakened && zone < 2)
    this.hint.setTint(this.sheltered ? 0xe8a848 : 0xffffff)
    this.prompt.setVisible(
      Math.abs(p.x - tuwa.landmark.x) < 42 && Math.abs(p.y - tuwa.landmark.y) < 28,
    )
    for (const lamp of this.lamps) {
      if (
        on &&
        Math.abs(p.y - lamp.y) < 3 &&
        p.x >= lamp.x &&
        p.x < lamp.x + 95 &&
        lamp.x > state.checkpoint &&
        !this.awakened
      ) {
        start(2, lamp.x)
        sound('chime')
      }
      lamp.halo.setAlpha(state.checkpoint >= lamp.x ? 0.85 : 0.27)
    }
    for (const ledge of this.weak) {
      const {
        floor: [x, y, w],
        obj,
        body,
      } = ledge
      if (ledge.restore) {
        if (t >= ledge.restore) {
          body.enable = true
          obj.setVisible(true).setAlpha(1).setAngle(0).setY(y)
          ledge.restore = ledge.held = 0
        }
        continue
      }
      const standing = on && p.x >= x && p.x < x + w && Math.abs(p.y - y) < 3
      ledge.held = standing ? ledge.held + dt : 0
      obj.setAngle(standing ? Math.sin(t / 40) * Math.min(3, ledge.held / 120) : 0)
      if (standing && Math.floor((ledge.held - dt) / 100) !== Math.floor(ledge.held / 100)) {
        const gravel = s.add.rectangle(p.x, y + 9, 1, 2, 0x7d8796).setDepth(6)
        s.tweens.add({
          targets: gravel,
          y: y + 40,
          alpha: 0,
          duration: 400,
          onComplete: () => gravel.destroy(),
        })
      }
      if (ledge.held >= 500) {
        body.enable = false
        ledge.restore = t + 3400
        s.dust(p.x, y)
        sound('rockfall')
        s.tweens.add({ targets: obj, y: y + 45, alpha: 0, duration: 350 })
      }
    }
    const warm = 1 - Phaser.Math.SmoothStep(p.y, 100, 390),
      r = this.rays.clear()
    for (let i = 0; i < 7; i++)
      r.fillStyle(0xe8a848, 0.011 * warm).fillTriangle(330, 0, 30 + i * 25, 180, 90 + i * 30, 180)
    this.ridges.forEach((ridge, i) =>
      ridge.setPosition(
        -20 - s.cameras.main.scrollX * (0.05 + i * 0.04),
        38 + i * 24 + (700 - p.y) * (0.015 + i * 0.012),
      ),
    )
    const mist = this.mist.clear()
    for (let i = 0; i < 7; i++)
      mist
        .fillStyle(0x8895a9, 0.18)
        .fillEllipse(
          ((i * 97 + (t / 130) * (i % 2 ? 1 : -1) + 500) % 450) - 60,
          112 + i * 13,
          170,
          8 + (i % 3),
        )
    this.beacon.setAlpha(
      (1 - Phaser.Math.SmoothStep(700 - p.y, 420, 540)) * (0.8 + Math.sin(t / 130) * 0.15),
    )
    const g = this.weather.clear()
    for (let i = 0; i < (32 + this.gust * 55) * (1 - calm); i++) {
      const x = (i * 113 - t * (0.035 + this.gust * 0.13)) % 360,
        y = (i * 43 + t * 0.055) % 190
      g.lineStyle(0.5, 0xb5c7df, 0.2 + (i % 3) * 0.1).lineBetween(
        x < 0 ? x + 360 : x,
        y,
        (x < 0 ? x + 360 : x) - 2 - this.gust * 8,
        y + 3,
      )
    }
    const c = this.cloak.clear()
    if (this.gust > 0.2 && !this.sheltered) {
      c.fillStyle(0x454353).fillTriangle(
        p.x - 2,
        p.y - 20,
        p.x - 14 - this.gust * 7,
        p.y - 13 + Math.sin(t / 38) * 4,
        p.x - 3,
        p.y - 5,
      )
      c.lineStyle(0.5, 0x827a70).lineBetween(
        p.x - 3,
        p.y - 19,
        p.x - 13 - this.gust * 6,
        p.y - 13 + Math.sin(t / 38) * 4,
      )
    }
    this.halo.setScale(0.8 + Math.sin(t / 160) * 0.04 + (this.awakened ? 0.5 : 0))
    const f = this.fire.clear(),
      { x, y } = tuwa.flame
    f.lineStyle(3, 0x544331)
      .lineBetween(x, y, x - 3, y - 29)
      .lineBetween(x - 2, y - 15, x - 13, y - 25)
      .lineBetween(x - 3, y - 22, x + 9, y - 33)
    // Plain crook in the light of the unconsumed tree, with no human depiction.
    if (!this.awakened) {
      f.lineStyle(1.5, 0xfff1d0, 0.85 + Math.sin(t / 170) * 0.15)
        .lineBetween(x + 23, y - 2, x + 25, y - 24)
        .lineBetween(x + 25, y - 24, x + 30, y - 26)
        .lineBetween(x + 30, y - 26, x + 32, y - 22)
    }
    for (let i = 0; i < 18; i++) {
      const u = x - 13 + i * 1.5,
        h = 8 + Math.sin(i * 3 + t / 120) * 4
      f.fillStyle(i % 3 ? 0xe8a848 : 0xb85e24).fillTriangle(
        u,
        y - 13,
        u + 4,
        y - 13,
        u + Math.sin(t / 130 + i) * 3,
        y - 24 - h,
      )
      if (i % 3 === 0) f.fillStyle(0xfff1d0).fillRect(u + 1, y - 22, 1, 6)
      const a = (i / 18 + t / 2400) % 1
      f.fillStyle(0xe8a848, 1 - a).fillRect(x + Math.sin(i * 3) * 15, y - 24 - a * 35, 0.7, 1)
    }
    if (!this.awakened && on && p.x >= 1005 && p.y < 110) this.collect()
  }
}
