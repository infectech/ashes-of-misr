import Phaser from 'phaser'
import { ground, nileBackdrop } from '../art/Nile'
import { image } from '../art/Finish'
import { pill } from './Story'
import { nile, river } from '../levels/levelData'
import { sound } from '../utils/AudioSynth'
import { state, start } from '../state/GameState'
import type { GameScene } from './GameScene'

class Searchlight {
  boat?: Phaser.GameObjects.Image
  halo: Phaser.GameObjects.Image
  beam: Phaser.GameObjects.Graphics
  flame: Phaser.GameObjects.Graphics
  alarmUntil = 0
  constructor(
    s: GameScene,
    public x: number,
    public travel: number,
    public phase: number,
    public height = 0,
  ) {
    if (travel) this.boat = image(s, x, 90, 'barge').setDepth(-4)
    else
      s.add
        .graphics()
        .setDepth(-1)
        .fillStyle(0x281a18)
        .fillRect(x - 2, height, 4, 14)
        .fillRect(x - 6, height + 2, 12, 3)
        .fillStyle(0xd39147)
        .fillRect(x - 6, height + 2, 12, 1)
    this.halo = image(s, x, 0, 'lamp-halo').setDepth(5).setBlendMode(Phaser.BlendModes.ADD)
    this.beam = s.add.graphics().setDepth(6).setBlendMode(Phaser.BlendModes.ADD)
    this.flame = s.add.graphics().setDepth(7)
  }
  sweep(t: number, px: number, py: number) {
    const a = t * 0.001 + this.phase,
      x = this.x + Math.sin(a * 0.63) * this.travel,
      y = this.boat ? 56 + Math.sin(a * 2) * 1.5 : this.height
    this.boat?.setPosition(x - 7.5, y + 24)
    this.halo
      .setPosition(x, y)
      .setScale(0.29 + 0.02 * Math.sin(a * 29))
      .setAlpha(0.85 + 0.1 * Math.sin(a * 33))
    this.flame
      .clear()
      .fillStyle(0xff9621)
      .fillTriangle(
        x - 3,
        y + 2,
        x + 3,
        y + 2,
        x + Math.sin(a * 17) * 2,
        y - 6 - Math.sin(a * 21) * 2,
      )
      .fillStyle(0xffeca1)
      .fillRect(x - 1, y - 2, 2, 4)
    const g = this.beam.clear()
    if (Math.abs(x - px) > 340) return false
    const end = 149,
      span = this.boat ? 31 : 24,
      dx = (this.boat ? 73 : 66) * Math.sin(a * (this.boat ? 1.28 : 1.92)),
      f = (py - y) / (end - y),
      alert = t < this.alarmUntil
    for (let i = 0; i < 9; i++) {
      const h = span * (1.28 - i * 0.07)
      g.fillStyle(alert ? 0x8f2d2d : 0xe8a848, alert ? 0.125 : 0.044).fillTriangle(
        x,
        y,
        x + dx - h,
        end,
        x + dx + h,
        end,
      )
    }
    return f > 0 && f < 1 && Math.abs(px - x - dx * f) < span * f
  }
}
export class Nile {
  lights: Searchlight[]
  lamps: { x: number; object: Phaser.GameObjects.Image; light: Phaser.GameObjects.Image }[]
  riverFx: Phaser.GameObjects.Graphics
  fx: Phaser.GameObjects.Graphics
  prompt: Phaser.GameObjects.Container
  hint: Phaser.GameObjects.Container
  hidden = false
  busy = false
  inspected = false
  alarms = 0
  covered = false
  nextShot = 0
  private exposedSince?: number
  nextLap = 0
  target?: { x: number; y: number; at: number }
  private reeds: number[]
  private bank(x: number) {
    return this.s.level.floors.find(([a, , w]) => x >= a && x < a + w)?.[1] ?? 149
  }
  constructor(public s: GameScene) {
    nileBackdrop(s, s.approach)
    this.reeds = s.approach ? [96, 181, 557, 679, 849, 954, 1090, 1210, 1430] : nile.reeds
    if (s.approach)
      for (const x of this.reeds) {
        image(s, x, this.bank(x), 'reed0').setOrigin(0.5, 1).setDepth(3)
        image(s, x, this.bank(x), 'leaf0').setOrigin(0.5, 1).setDepth(13).setAlpha(0.8)
      }
    this.riverFx = s.add.graphics().setScrollFactor(0).setDepth(14)
    this.fx = s.add.graphics().setDepth(18)
    this.lights = s.approach
      ? [new Searchlight(s, 824, 88, 0), new Searchlight(s, 1125, 110, 2)]
      : [
          ...nile.patrols.map(([x, r, p]) => new Searchlight(s, x, r, p)),
          ...nile.watches.map(([x, y], i) => new Searchlight(s, x, 0, i + 1, y)),
        ]
    this.lamps = (s.approach ? [] : nile.checkpoints).map((x) => ({
      x,
      object: image(s, x + 13, ground(x), 'unlit')
        .setOrigin(0.5, 1)
        .setDepth(3),
      light: image(s, x + 13, ground(x) - 20, 'lamp-halo')
        .setScale(0.33)
        .setDepth(5)
        .setBlendMode(Phaser.BlendModes.ADD),
    }))
    this.prompt = pill(
      s,
      nile.chest.x,
      ground(nile.chest.x) - 32,
      s.touch ? 'Inspect' : '[E] Inspect',
    )
    this.prompt
      .setSize(88, 51)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.inspect())
    this.hint = pill(s, 100, 93, s.touch ? 'Hold eye' : '[S] Hide')
  }
  inspect() {
    if (!this.prompt.visible || this.busy || this.s.paused || this.s.ended) return
    this.inspected = true
    this.prompt.setVisible(false)
    sound('chime')
    this.s.caption(nile.chest.name + '\n' + nile.chest.text, 4500)
  }
  water(t: number) {
    const g = this.riverFx.clear(),
      h = Math.round(148 + Math.sin(t * 0.0015) * 4)
    g.fillStyle(0x0d1e26, 0.97).fillRect(0, h, 320, 180 - h)
    g.fillStyle(0x53675e, 0.66).fillRect(0, h, 320, 0.5)
    for (let j = 0; j < 330; j++) {
      const x = ((j * 83 + t * 0.004 * ((j % 3) + 1)) % 337) - 17,
        y = h + ((j * 11) % 43) + Math.sin(t * 0.002 + j) * 0.8
      g.fillStyle(
        Math.abs(x - 192) < j % 56 && j % 4 === 0 ? 0x9c7a4c : 0x1c3842,
        0.42 + 0.29 * Math.sin(j + t * 0.002),
      ).fillRect(x, y, 3 + (j % 17), 0.5)
    }
    for (let i = 0; i < 32; i++) {
      const x = (i * 93 + t * 0.009) % 330,
        y = 75 + ((i * 43) % 65) + Math.sin(t * 0.002 + i) * 2
      g.fillStyle(0xffce6b, 0.38 + 0.35 * Math.sin(t * 0.003 + i)).fillRect(
        x,
        y,
        i % 4 ? 0.5 : 1,
        1,
      )
    }
    return h
  }
  splash() {
    const s = this.s,
      p = s.hero
    this.busy = true
    s.physics.pause()
    p.setVisible(false)
    sound('splash')
    this.target = undefined
    s.touch?.reset()
    for (let j = 0; j < (state.reducedMotion ? 7 : 22); j++) {
      const o = s.add.rectangle(p.x, p.y, 1, 2, j % 3 ? 0x8eb0b4 : 0xeadab7).setDepth(19)
      s.tweens.add({
        targets: o,
        x: p.x + Math.random() * 32 - 16,
        y: p.y - 6 - Math.random() * 19,
        alpha: 0,
        duration: 360,
      })
    }
    s.time.delayedCall(215, () => s.cameras.main.fadeOut(250, 10, 13, 20))
    s.time.delayedCall(480, () => s.scene.restart({ splash: true, retry: true }))
  }

  ending() {
    const s = this.s,
      cam = s.cameras.main
    this.busy = true
    s.touch?.reset()
    s.physics.pause()
    s.hero.pose('idle')
    s.hero.setVelocity(0, 0)
    s.shown = 3
    s.caption(river.captions[2][1], 4200)
    cam.stopFollow()
    cam.removeBounds()
    const from = cam.scrollX
    const caption = s.message!
    s.hud.health.setVisible(false)
    s.hud.pause.setVisible(false)
    s.touch?.buttons.forEach((b) => b.setVisible(false))
    if (state.reducedMotion) {
      cam.setScroll(1348, 12)
    } else
      s.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 3400,
        ease: 'Sine.easeInOut',
        onUpdate: (tw) => {
          const v = tw.getValue() ?? 0,
            k = 1 + v * 0.23
          cam.setZoom(k * 2).setScroll(from + (1348 - from) * v, 12 * v)
          caption.setScale(1 / k)
        },
      })
    s.time.delayedCall(4250, () => {
      this.busy = false
      s.win()
    })
  }
  tick(t: number) {
    const s = this.s,
      p = s.hero,
      x = p.x,
      y = p.y,
      g = this.fx.clear(),
      surface = this.water(t),
      on = p.body.blocked.down || p.body.touching.down
    if (y > surface) {
      this.splash()
      return
    }
    if (t > this.nextLap) {
      this.nextLap = t + 3550
      if (x < 1350) sound('water', Math.min(1, (1350 - x) / 140))
    }
    if (!s.approach && x >= 1440 && on) {
      this.ending()
      return
    }
    this.hidden =
      !!on &&
      (p.mode === 'Crouch' || (p.mode === 'Idle' && Math.abs(p.body.velocity.x) < 3)) &&
      this.reeds.some((a) => Math.abs(x - a) < 20 && Math.abs(y - this.bank(a)) < 2)
    if (this.hidden) {
      p.setTexture(p.texture.key + '-hidden').setAlpha(0.45)
      g.fillStyle(0x0b1019, 0.85).fillCircle(x, y - 31, 6)
      g.lineStyle(0.8, 0xe8be6f)
        .lineBetween(x - 5, y - 32, x, y - 29)
        .lineBetween(x, y - 29, x + 5, y - 32)
        .lineBetween(x, y - 29, x, y - 27)
    }
    const reed = this.reeds.find((a) => Math.abs(a - x) < 32 && Math.abs(this.bank(a) - y) < 10)
    this.hint.setVisible(!this.hidden && reed !== undefined && s.story.nearby < 0)
    if (reed) this.hint.setPosition(reed, this.bank(reed) - 45)
    this.prompt.setVisible(
      !s.approach &&
        Math.abs(nile.chest.x - x) < 33 &&
        Math.abs(y - ground(nile.chest.x)) < 18 &&
        !this.inspected,
    )
    for (const lamp of this.lamps) {
      if (
        on &&
        x >= lamp.x + 3 &&
        x < lamp.x + 85 &&
        Math.abs(ground(lamp.x) - y) < 2 &&
        lamp.x > state.checkpoint
      ) {
        start(0, lamp.x)
        sound('chime')
      }
      const lit = state.checkpoint >= lamp.x
      lamp.object.setTexture(lit ? 'lit' : 'unlit')
      lamp.light.setVisible(lit).setAlpha(0.7 + Math.sin(t * 0.008) * 0.14)
    }
    // Cover also protects against a volley that was committed before hiding.
    const behind = !s.approach && nile.cover.some((a) => Math.abs(x - a) < 10 && y > ground(a) - 31)
    this.covered = false
    for (const lamp of this.lights) {
      const seen = lamp.sweep(t, x, y - 9)
      if (!seen || x < 400 || x >= 1350) continue
      this.covered = true
      if (!this.hidden && !behind && t > this.nextShot && p.invuln <= 0) {
        this.exposedSince ??= t
        if (state.equipped.includes(0) && t - this.exposedSince < 260) continue
        this.alarms++
        lamp.alarmUntil = t + 570
        this.nextShot = t + (state.equipped.includes(0) ? 2450 : 1800)
        this.target = { x, y, at: t + 660 }
        sound('alarm')
      }
    }
    if (!this.covered || this.hidden || behind || t <= this.nextShot || p.invuln > 0)
      this.exposedSince = undefined
    const aim = this.target
    if (!aim) return
    const remaining = aim.at - t
    if (remaining > 0) {
      g.lineStyle(0.8, 0xff6040)
        .lineBetween(aim.x - 12, aim.y - 2, aim.x + 12, aim.y - 2)
        .lineBetween(aim.x, aim.y - 6, aim.x, aim.y + 2)
      return
    }
    if (remaining > -200) {
      const f = -remaining / 200
      for (const dx of [-9, 0, 9]) {
        const u = aim.x + dx + 32 * (1 - f),
          v = aim.y * f
        g.lineStyle(1, 0xe5b677).lineBetween(u, v, u + 6, v - 24)
        g.fillStyle(0xf7d3a2).fillTriangle(u, v, u - 1, v - 7, u + 3, v - 6)
      }
      return
    }
    sound('volley')
    s.dust(aim.x, aim.y)
    if (!this.hidden && !behind && Math.abs(x - aim.x) < 15 && Math.abs(y - aim.y) < 23) p.hurt(1)
    this.target = undefined
  }
}
