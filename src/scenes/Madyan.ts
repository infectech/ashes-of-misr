import Phaser from 'phaser'
import { canyonBackdrop } from '../art/Madyan'
import { image } from '../art/Finish'
import { label } from '../art/Font'
import { cream } from '../config'
import { exile, madyan } from '../levels/levelData'
import { start, state } from '../state/GameState'
import { score, sound } from '../utils/AudioSynth'
import type { GameScene } from './GameScene'

const { well, gate, camp, checkpoints, zones } = madyan
const springZone = zones[2],
  oasisZone = zones[3]
const travel = 44

export class Madyan {
  backdrop: ReturnType<typeof canyonBackdrop>
  stone: Phaser.Types.Physics.Arcade.ImageWithDynamicBody
  door: Phaser.Types.Physics.Arcade.ImageWithStaticBody
  prompt: Phaser.GameObjects.Container
  lamps: { x: number; halo: Phaser.GameObjects.Image }[]
  wind: Phaser.GameObjects.Graphics
  water: Phaser.GameObjects.Graphics
  flames: Phaser.GameObjects.Graphics
  busy = false
  inspected = false
  opened = state.checkpoint >= checkpoints[2]
  gust = 0
  private combatHint: Phaser.GameObjects.Container
  private jumpHint: Phaser.GameObjects.Container
  private bridgeHint: Phaser.GameObjects.Container
  private gateHint: Phaser.GameObjects.Container
  private grounded = true
  private sandOffset = 0
  private nextAir = 0
  private nextScrape = 0
  private key: Phaser.Input.Keyboard.Key
  private touch?: Phaser.Input.Pointer
  private held = 0
  constructor(public s: GameScene) {
    this.backdrop = canyonBackdrop(s)
    this.wind = s.add.graphics().setScrollFactor(0).setDepth(16)
    this.water = s.add.graphics().setDepth(6)
    this.flames = s.add.graphics().setDepth(7)
    this.lamps = checkpoints.map((x) => {
      image(s, x + 13, 135, 'lit')
        .setOrigin(0.5, 1)
        .setDepth(3)
      return {
        x,
        halo: image(s, x + 13, 115, 'lamp-halo')
          .setDepth(6)
          .setBlendMode(Phaser.BlendModes.ADD),
      }
    })
    this.stone = s.physics.add
      .image(well.x + (this.opened ? travel : 0), well.y - 12.5, 'lid')
      .setScale(0.5)
      .setDepth(8)
    this.stone.body.setAllowGravity(false).setImmovable(true)
    s.physics.add.collider(s.hero, this.stone)
    this.door = s.physics.add
      .staticImage(gate, 135, 'well-gate')
      .setOrigin(0.5, 1)
      .setScale(0.5)
      .setDepth(7)
      .refreshBody()
    if (this.opened) this.door.disableBody(true, true)
    else s.physics.add.collider(s.hero, this.door)
    this.key = s.input.keyboard!.addKey('E')
    this.prompt = this.tag(
      well.x,
      74,
      s.touch ? 'Tap: inspect   Hold: heave' : '[E] Inspect   Hold to heave',
    )
    this.prompt.setSize(115, 33).setInteractive({ useHandCursor: true }).setVisible(false)
    this.prompt.on(
      'pointerdown',
      (p: Phaser.Input.Pointer, _x: number, _y: number, event: Phaser.Types.Input.EventData) => {
        event.stopPropagation()
        if (s.paused || s.ended) return
        this.touch = p
        this.inspect()
      },
    )
    this.combatHint = this.tag(
      135,
      83,
      s.touch ? 'Sword: slash    Shield: parry' : 'J  Slash    K  Parry on glint',
    )
    this.jumpHint = this.tag(252, 72, s.touch ? 'Jump and dash' : 'Space  Jump    C  Dash')
    this.bridgeHint = this.tag(616, 55, 'Cross before it falls')
    this.gateHint = this.tag(gate - 24, 42, '<  Unseal the well')
    const glow = image(s, camp - 17, 127, 'lamp-halo')
      .setDepth(8)
      .setBlendMode(Phaser.BlendModes.ADD)
    s.tweens.add({
      targets: glow,
      scale: 0.67,
      alpha: 0.8,
      duration: 310,
      yoyo: true,
      repeat: -1,
    })
    this.light(s.hero.x)
  }
  private tag(x: number, y: number, text: string) {
    const a = label(this.s, 0, -4, text, cream).setScrollFactor(1).setScale(0.39)
    const panel = this.s.add
      .rectangle(0, 0, a.displayWidth + 12, 13, 0x16121b, 0.87)
      .setStrokeStyle(0.5, 0xb48348)
    return this.s.add.container(x, y, [panel, a]).setDepth(22)
  }
  inspect() {
    if (!this.prompt.visible || this.busy || this.s.paused || this.s.ended) return
    this.inspected = true
    sound('chime')
    this.s.caption(well.name + '\n' + well.text, 4400)
  }
  private heave(t: number, dt: number) {
    const s = this.s,
      p = s.hero,
      rock = this.stone,
      dx = rock.x - p.x,
      near = Math.abs(dx) < 37 && Math.abs(p.y - well.y) < 3 && p.body.blocked.down
    this.prompt
      .setPosition(rock.x, 70 + Math.sin(t / 305) * 2)
      .setVisible(near && (!this.opened || !this.inspected))
    if (!this.touch?.isDown) this.touch = undefined
    this.held = near && (this.key.isDown || this.touch) ? this.held + dt : 0
    rock.setVelocityX(0)
    if (!near || this.opened || p.lock > 0) return
    const side = Math.sign(dx),
      dir = Number(p.right) - Number(p.left),
      grip = this.held > 185
    if (!grip && (dir !== side || Math.abs(dx) > 24)) return
    const move = grip && dir ? dir : side
    p.facing = side
    p.pose('heave')
    p.setVelocityX(move * 23)
    rock.setVelocityX(move * 23)
    if (t >= this.nextScrape) {
      this.nextScrape = t + 160
      s.dust(rock.x - move * 14, well.y)
      s.cameras.main.shake(95, 0.0015)
      sound('scrape')
    }
    if (Math.abs(rock.x - well.x) >= travel) {
      rock.body.reset(well.x + Math.sign(rock.x - well.x) * travel, well.y - 12.5)
      this.opened = true
      this.door.body.enable = false
      s.tweens.add({
        targets: this.door,
        y: 215,
        duration: 960,
        ease: 'Sine.easeIn',
        onComplete: () => this.door.destroy(),
      })
      sound('splash')
      sound('chime')
      s.dust(gate, 135)
    }
  }
  private light(x: number) {
    const f = Phaser.Math.SmoothStep(x, springZone.from, oasisZone.from)
    const sunset = Phaser.Math.SmoothStep(x, springZone.from, well.x)
    this.backdrop.sun.setY(88 * sunset).setAlpha(1 - sunset)
    this.backdrop.dusk.setAlpha(f)
    this.backdrop.cliffs.setAlpha(0.82 * (1 - f))
  }
  private atmosphere(t: number, dt: number) {
    const s = this.s,
      x = s.hero.x,
      g = this.wind.clear()
    this.light(x)
    const exposed = madyan.exposed.some(([a, b]) => x > a && x < b)
    this.gust = exposed ? Math.max(0, Math.sin(t * 0.0019)) ** 2 : 0
    const breeze = 1 - Phaser.Math.SmoothStep(x, springZone.from, well.x)
    if (t >= this.nextAir) {
      if (x >= oasisZone.from) sound('crickets')
      else if (x >= springZone.from) sound('water', this.opened ? 0.8 : 0.25)
      else sound('canyon', 1 + this.gust)
      this.nextAir = t + (x >= oasisZone.from ? 1360 + Math.random() * 900 : 2300)
    }
    this.sandOffset += dt * (0.045 + this.gust * 0.13)
    for (let i = 0; i < (44 + this.gust * 80) * breeze; i++) {
      const u = 340 - ((i * 113 + this.sandOffset * (1 + (i % 4))) % 365),
        v = (i * 43 + Math.sin(t / 420 + i) * 4) % 170
      g.fillStyle(0xffd794, (0.18 + (i % 4) * 0.08) * breeze).fillRect(
        u,
        v,
        1 + (i % 4) + this.gust * 9,
        0.5,
      )
    }
    for (let i = 0; i < 6 && breeze > 0; i++) {
      const u = 328 - ((i * 87 + this.sandOffset * 0.55) % 465)
      for (let j = 0; j < 28; j++)
        g.fillStyle(0xffd992, Math.sin(j / 9) * 0.09 * breeze).fillRect(
          u + j * 4,
          65 + i * 17 + 3 * Math.sin(t / 620 + j / 7 + i),
          4,
          1 + (j % 3),
        )
    }
  }
  private oasis(t: number) {
    const g = this.water.clear(),
      fire = this.flames.clear()
    if (this.opened) {
      g.fillStyle(0x23404d)
        .fillRect(well.x - 18, 134, 36, 4)
        .fillRect(1210, 151, 590, 4)
      for (let j = 0; j < 4; j++) {
        const offset = Math.sin(t / 290 + j) * 2
        g.fillStyle(0x67afbe, 0.82)
          .fillRect(well.x + 12 + j, 136, 1, 17)
          .fillRect(well.x - 15 + 8 * j + offset, 135, 7, 0.5)
      }
      for (let i = 0; i < 28; i++) {
        const a = (t / 900 + i * 0.211) % 1
        g.fillStyle(0xabe2df, 1 - a).fillRect(
          well.x + Math.sin(i * 4) * 17 * a,
          135 - Math.sin(a * Math.PI) * (8 + (i % 10)),
          1,
          1.5,
        )
      }
      for (let i = 0; i < 76; i++)
        g.fillStyle(0x94cfd2, 0.31 + Math.sin(i + t / 440) * 0.25).fillRect(
          1210 + i * 8 + Math.sin(i + t / 530) * 4,
          151 + (i % 4),
          4,
          0.5,
        )
    }
    const x = camp - 17
    fire.fillStyle(0x24171b).fillRect(x - 10, 132, 20, 3)
    for (let i = 0; i < 16; i++) {
      const h = 5 + Math.sin(i * 4 + t / 95) * 3 + Math.sin(i + t / 135) * 3
      fire
        .fillStyle(i % 3 ? 0xf37821 : 0xffd567)
        .fillTriangle(
          x - 7 + i,
          133,
          x - 4 + i,
          133,
          x - 7 + i + Math.sin(t / 122 + i) * 3,
          128 - h,
        )
      const a = (i / 16 + t / 1850) % 1
      fire
        .fillStyle(0xffb359, 1 - a)
        .fillRect(x + Math.sin(i * 13 + a * 3) * 7 - a * 9, 129 - a * 34, 0.7, 1)
    }
  }
  private ending() {
    const s = this.s,
      cam = s.cameras.main
    this.busy = true
    s.touch?.reset()
    s.physics.pause()
    s.hero.setVelocity(0, 0).setAlpha(1)
    s.hero.pose('idle')
    s.shown = 3
    s.caption(exile.captions[2][1].replace('. Before', '.\nBefore'), 4900)
    s.hud.health.setVisible(false)
    s.hud.pause.setVisible(false)
    s.touch?.buttons.forEach((b) => b.setVisible(false))
    cam.stopFollow().removeBounds()
    s.tweens.add({
      targets: cam,
      scrollY: -69,
      duration: 4600,
      ease: 'Sine.easeInOut',
      onUpdate: () => this.oasis(s.time.now),
      onComplete: () => {
        this.busy = false
        s.win()
      },
    })
  }
  tick(t: number, dt: number) {
    const s = this.s,
      p = s.hero,
      on = p.body.blocked.down || p.body.touching.down
    this.combatHint.setVisible(p.x < 181 && s.foes[0]?.active === true)
    this.jumpHint.setVisible(p.x >= 181 && p.x < 276)
    this.bridgeHint.setVisible(p.x > 458 && p.x < 601)
    this.gateHint.setVisible(!this.opened && p.x > gate - 65)
    // Let the percussion fall away as the last lantern comes into view.
    score(p.x >= checkpoints[2] ? null : s.chapter)
    this.atmosphere(t, dt)
    if (on && !this.grounded) s.dust(p.x, p.y)
    this.grounded = on
    for (const { x, halo } of this.lamps) {
      if (on && p.x >= x + 3 && x > state.checkpoint && (x !== checkpoints[2] || this.opened)) {
        start(1, x)
        sound('chime')
      }
      halo.setScale((state.checkpoint >= x ? 0.51 : 0.28) + Math.sin(t / 145) * 0.023)
    }
    this.heave(t, dt)
    if (p.x >= springZone.from) this.oasis(t)
    if (on && this.opened && p.x >= camp) this.ending()
  }
}

// Shake the sprite only: the static collision surface stays level until it gives way.
export function bridge(s: GameScene, obj: Phaser.GameObjects.Image, y: number) {
  const body = obj.body as Phaser.Physics.Arcade.StaticBody,
    x = obj.x
  obj.setName('bridge-' + (x - obj.displayWidth / 2))
  let falling = false
  s.physics.add.collider(s.hero, obj, () => {
    if (falling || Math.abs(s.hero.body.bottom - y) > 1) return
    falling = true
    s.time.addEvent({
      delay: 60,
      repeat: 8,
      callback: () => {
        obj.x = x + Math.round(Math.random() * 2 - 1)
        const pebble = s.add
          .rectangle(x + (Math.random() - 0.5) * obj.displayWidth, y + 11, 2, 2, 0xb68251)
          .setDepth(5)
        s.tweens.add({
          targets: pebble,
          y: y + 61,
          alpha: 0,
          duration: 420,
          ease: 'Quad.easeIn',
          onComplete: () => pebble.destroy(),
        })
      },
    })
    s.time.delayedCall(600, () => {
      body.enable = false
      s.dust(x, y)
      sound('rockfall')
      s.tweens.add({
        targets: obj,
        y: 211,
        angle: 12,
        alpha: 0,
        duration: 500,
        ease: 'Quad.easeIn',
      })
      s.time.delayedCall(3500, () => {
        obj
          .setPosition(x, y + 7)
          .setAngle(0)
          .setAlpha(1)
        body.enable = true
        falling = false
      })
    })
  })
}
