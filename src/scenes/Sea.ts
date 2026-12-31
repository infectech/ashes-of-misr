import Phaser from 'phaser'
import type { GameScene } from './GameScene'
import { sea } from '../levels/levelData'
import { SeaArt } from '../art/Sea'
import { label } from '../art/Font'
import { pill } from './Story'
import { start, state, finish, rules } from '../state/GameState'
import { sound, score, mountain } from '../utils/AudioSynth'
import { haptic } from './Court'

type Barrier = {
  x: number
  wall: Phaser.GameObjects.Rectangle
  art: Phaser.GameObjects.Graphics
}
type Debris = {
  x: number
  y: number
  timer: number
  phase: 'waiting' | 'warning' | 'falling' | 'spent'
}
export class Sea {
  chase: number
  inspected = false
  reading = false
  resetting = false
  phase: 'chase' | 'collapse' | 'dawn' = 'chase'
  collapse = 0
  dawn = 0
  stumble = 0
  hitCooldown = 0
  barriers: Barrier[] = []
  debris: Debris[] = sea.debris.map((x) => ({
    x,
    y: -20,
    timer: 0,
    phase: 'waiting',
  }))
  captionsSeen = new Set<number>()
  private art: SeaArt
  private detail: Phaser.GameObjects.Graphics
  private progress: Phaser.GameObjects.Graphics
  private prompt: Phaser.GameObjects.Container
  private zoneLabel: Phaser.GameObjects.Image
  private zone = -1
  private hoof = 0
  private splash = 0
  private shock = 0
  private wave?: { x: number; y: number }
  private readTimer?: Phaser.Time.TimerEvent
  get busy() {
    return this.reading || this.resetting || this.phase !== 'chase'
  }
  get pace() {
    const p = this.s.hero
    if (this.stumble > 0) return p.body.blocked.down ? 88 : 112
    if (p.body.blocked.down && sea.silt.some(([a, b]) => p.x >= a && p.x <= b)) return 89
    return p.x > 1250 && p.x < 2000 ? 123 : 112
  }
  constructor(public s: GameScene) {
    this.chase = s.hero.x - 135
    this.art = new SeaArt(s)
    this.detail = s.add.graphics().setDepth(6)
    this.progress = s.add.graphics().setScrollFactor(0).setDepth(105)
    this.zoneLabel = label(s, 160, 32, sea.zones[0], '#d6aa70')
      .setScale(0.43)
      .setScrollFactor(0)
      .setDepth(104)
    this.prompt = pill(s, sea.landmark.x, sea.landmark.y - 32, s.touch ? 'Inspect' : '[E] Inspect')
      .setSize(52, 32)
      .setInteractive()
      .on('pointerdown', () => this.inspect())
    for (const x of sea.barriers) {
      const floor = s.level.floors.find(([a, , w]) => x >= a && x < a + w)!
      const wall = s.add.rectangle(x, floor[1] - 17, 12, 34, 0x334750, 0).setDepth(6)
      s.physics.add.existing(wall, true)
      const art = s.add.graphics().setDepth(7)
      art.fillStyle(0x2e2f33).fillTriangle(x - 10, floor[1], x - 4, floor[1] - 33, x + 10, floor[1])
      art.lineStyle(1, 0x8baeb7).lineBetween(x - 4, floor[1] - 33, x + 3, floor[1] - 12)
      art.lineStyle(1, 0xd6aa70).lineBetween(x - 2, floor[1] - 23, x - 5, floor[1] - 13)
      s.physics.add.collider(s.hero, wall, () => this.hit())
      this.barriers.push({ x, wall, art })
    }
    mountain({ wind: 0.33, hum: 0.07 })
    s.events.once('shutdown', () => mountain(null))
  }
  hit() {
    const p = this.s.hero
    if (this.hitCooldown > 0 || p.mode === 'Dash' || this.busy) return
    this.stumble = state.equipped.includes(4) ? 180 : 360
    this.hitCooldown = 900
    this.chase += 17
    p.invuln = 450
    haptic()
    sound('hurt')
    if (!state.reducedMotion) this.s.cameras.main.shake(100, 0.002)
  }
  pulse() {
    const p = this.s.hero
    for (const b of this.barriers)
      if (b.wall.active && Math.abs(b.x - p.x) < 67 && Math.abs(b.wall.y - (p.y - 12)) < 48) {
        b.wall.destroy()
        b.art.destroy()
        this.s.dust(b.x, p.y)
        haptic()
      }
    if (this.wave && Math.abs(this.wave.x - p.x) < 72) this.wave = undefined
    for (const d of this.debris)
      if (Math.abs(d.x - p.x) < 65 && d.phase !== 'spent') d.phase = 'spent'
    for (const x of sea.foam)
      if (Math.abs(x - p.x) < 65) this.suppressed.set(x, this.s.clock + 1300)
    this.chase -= 22
  }
  private suppressed = new Map<number, number>()
  inspect() {
    const p = this.s.hero
    if (this.reading) {
      this.closeInspect()
      return
    }
    if (
      this.busy ||
      this.s.paused ||
      Math.abs(p.x - sea.landmark.x) > 44 ||
      Math.abs(p.y - sea.landmark.y) > 30
    )
      return
    this.inspected = this.reading = true
    this.s.touch?.reset()
    this.s.physics.pause()
    mountain({ wind: 0.08, hum: 0.02 })
    const duration = 4500
    this.s.caption(sea.landmark.name + '\n' + sea.landmark.text, duration)
    this.readTimer = this.s.time.delayedCall(duration, () => this.closeInspect())
  }
  closeInspect() {
    if (!this.reading) return
    this.readTimer?.remove()
    this.reading = false
    this.chase = Math.min(this.chase, this.s.hero.x - 155)
    mountain({ wind: 0.33, hum: 0.07 })
    this.s.physics.resume()
  }
  reset() {
    if (this.busy) return
    this.resetting = true
    this.s.touch?.reset()
    this.s.physics.pause()
    this.s.cameras.main.fadeOut(180, 5, 8, 17)
    this.s.time.delayedCall(220, () => this.s.scene.restart({ splash: true }))
  }
  deliver() {
    if (this.phase !== 'chase') return
    this.phase = 'collapse'
    const s = this.s
    s.ended = true
    s.touch?.reset()
    s.physics.pause()
    s.hero.pose('idle')
    this.prompt.setVisible(false)
    score(null)
    mountain(null)
    if (!state.reducedMotion) s.cameras.main.flash(160, 220, 232, 240, false)
    haptic()
    // A short held frame precedes the visible collapse; no victory fanfare.
    s.time.delayedCall(210, () => {
      sound('seaCrash')
      if (state.reducedMotion) this.collapse = 1
      else {
        s.cameras.main.shake(1300, 0.008)
        s.tweens.add({
          targets: this,
          collapse: 1,
          duration: 1700,
          ease: 'Cubic.easeIn',
        })
      }
    })
    s.time.delayedCall(2100, () => {
      this.phase = 'dawn'
      if (state.reducedMotion) this.dawn = 1
      else s.tweens.add({ targets: this, dawn: 1, duration: 1900 })
      s.caption(s.level.captions[2][1], 5500)
      this.captionsSeen.add(2)
      s.shown = 3
      finish(4)
      s.victory = true
    })
    s.time.delayedCall(4400, () => sound('water', 0.15))
    s.time.delayedCall(8400, () => s.cameras.main.fadeOut(900, 18, 24, 43))
    s.time.delayedCall(9350, () => s.scene.start('ending'))
  }
  tick(t: number, dt: number) {
    const s = this.s,
      p = s.hero
    if (!this.busy) {
      this.hitCooldown = Math.max(0, this.hitCooldown - dt)
      this.stumble = Math.max(0, this.stumble - dt)
      this.chase = Math.max(p.x - 135, this.chase + dt * (p.x > 1250 ? 0.109 : 0.099))
      // Arcade bodies have no slope solver. Small, visible ramp risers are
      // stepped only on grounded contact; reef ledges still require a jump.
      if (p.x > 1990 && p.body.blocked.right && p.body.blocked.down) {
        const step = s.level.floors.find(
          ([x, y]) => x > p.x && x < p.x + 12 && p.y - y > 0 && p.y - y <= 20,
        )
        if (step) p.body.reset(p.x + 2, step[1] - 1)
      }
      const cam = s.cameras.main
      cam.setScroll(Phaser.Math.Clamp(p.x - 160, 0, s.level.width - 320), 0)
      if (p.x < this.chase + 12 || p.y > 193) {
        this.reset()
        return
      }
      if (p.x >= sea.ledge + 10 && p.y <= 89 && p.body.blocked.down) {
        this.deliver()
        return
      }
      for (const x of sea.checkpoints)
        if (x > state.checkpoint && p.x >= x + 5 && p.body.blocked.down) {
          start(4, x)
          this.chase = Math.min(this.chase, p.x - 175)
          p.charges = rules().charges
          sound('chime')
        }
      const index = p.x >= 1250 ? 1 : 0
      if (!this.captionsSeen.has(index) && t > 2800) {
        this.captionsSeen.add(index)
        s.shown = index + 1
        s.caption(s.level.captions[index][1], 4700)
      }
      if (t - this.hoof > (p.x > 1250 ? 310 : 390)) {
        sound('hooves', 0.7)
        this.hoof = t
      }
      if (t - this.splash > 600 && p.body.blocked.down && p.x < 2100) {
        sound('seaStep')
        this.splash = t
      }
      if (p.x > 1250 && p.x < 2000 && t - this.shock > 4200) {
        this.shock = t
        this.wave = { x: p.x - 130, y: p.y }
        if (!state.reducedMotion) s.cameras.main.flash(100, 122, 162, 188, false)
        sound('thunder', 0.4)
      }
      if (this.wave) {
        this.wave.x += dt * 0.168
        if (Math.abs(this.wave.x - p.x) < 9 && Math.abs(this.wave.y - p.y) < 16) {
          this.hit()
          this.wave = undefined
        } else if (this.wave.x > p.x + 190) this.wave = undefined
      }
      for (const d of this.debris) {
        if (d.phase === 'waiting' && p.x > d.x - 125) {
          d.phase = 'warning'
          d.timer = 850
        }
        if (d.phase === 'warning') {
          d.timer -= dt
          if (d.timer <= 0) d.phase = 'falling'
        }
        if (d.phase === 'falling') {
          d.y += dt * 0.24
          if (Math.abs(d.x - p.x) < 13 && Math.abs(d.y - (p.y - 10)) < 18) {
            this.hit()
            d.phase = 'spent'
          }
          if (d.y > 155) {
            d.phase = 'spent'
            s.dust(d.x, 140)
          }
        }
      }
    }
    this.draw(t)
  }
  private draw(t: number) {
    const s = this.s,
      p = s.hero,
      g = this.detail.clear()
    this.art.draw(t, p.x, this.chase, this.collapse, this.dawn)
    const zone = p.x < 500 ? 0 : p.x < 1250 ? 1 : p.x < 2000 ? 2 : 3
    if (zone !== this.zone) {
      this.zone = zone
      if (!this.busy) mountain({ wind: zone === 2 ? 0.43 : 0.33, hum: zone === 2 ? 0.1 : 0.07 })
      const a = label(s, 0, 0, sea.zones[zone], '#d6aa70')
      this.zoneLabel.setTexture(a.texture.key)
      a.destroy()
    }
    this.prompt.setVisible(
      !this.busy && Math.abs(p.x - sea.landmark.x) < 44 && Math.abs(p.y - sea.landmark.y) < 30,
    )
    for (const [a, b] of sea.silt) {
      g.fillStyle(0x28434b, 0.8).fillEllipse((a + b) / 2, 141, b - a, 3)
      for (let x = a; x < b; x += 9)
        g.fillStyle(0x7395a0, 0.6).fillRect(x, 139 + Math.sin(x + t / 220), 5, 1)
    }
    // Raised ridge relic; salt crystals trace the broken spokes.
    const { x, y } = sea.landmark
    g.lineStyle(2, 0x6d624e).strokeCircle(x, y - 8, 10)
    g.lineStyle(1, 0xc3ccc3).strokeCircle(x, y - 8, 11)
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI) / 3.5
      g.lineStyle(1, 0x9c987e).lineBetween(x, y - 8, x + Math.cos(a) * 10, y - 8 + Math.sin(a) * 10)
    }
    for (const cp of sea.checkpoints) {
      g.fillStyle(cp <= state.checkpoint ? 0xe9c488 : 0x73858d).fillTriangle(
        cp + 10,
        133,
        cp + 13,
        126,
        cp + 16,
        133,
      )
    }
    for (const x of sea.foam) {
      const active = t % 2300 > 1000 && (this.suppressed.get(x) ?? 0) < t
      g.lineStyle(1, active ? 0xcfdce3 : 0x56838c, 0.8).strokeEllipse(x, 139, 24, 4)
      for (let i = 0; i < 7; i++)
        g.fillStyle(active ? 0xcfdce3 : 0x164454, 0.8).fillRect(
          x - 10 + i * 3,
          139 - (active ? 14 + Math.sin(t / 90 + i) * 6 : 2),
          2,
          active ? 16 : 3,
        )
      if (!this.busy && active && Math.abs(x - p.x) < 12 && p.y > 119 && p.y < 148) this.hit()
    }
    for (const d of this.debris) {
      if (d.phase === 'warning') {
        g.lineStyle(1, 0xd6aa70, 0.4 + Math.sin(t / 65) * 0.3).lineBetween(d.x, 15, d.x, 135)
        g.fillStyle(0xe9c488).fillTriangle(d.x - 4, 112, d.x + 4, 112, d.x, 119)
      }
      if (d.phase === 'falling')
        g.fillStyle(0x6c8997).fillTriangle(d.x - 7, d.y - 12, d.x + 6, d.y - 8, d.x, d.y + 6)
    }
    if (this.wave && this.phase === 'chase')
      g.lineStyle(2, 0xcfdce3, 0.7).strokeEllipse(this.wave.x, this.wave.y - 9, 9, 20)
    // Pulse cues are readable before the collision, not just at the barrier.
    for (const b of this.barriers)
      if (b.wall.active && Math.abs(b.x - p.x) < 125) {
        g.lineStyle(1, 0xd6aa70, 0.6).strokeCircle(b.x, b.wall.y - 28, 5)
        g.lineBetween(b.x, b.wall.y - 32, b.x, b.wall.y - 24)
      }
    const bar = this.progress.clear(),
      u = 100 + Phaser.Math.Clamp(p.x / (sea.ledge + 10), 0, 1) * 120
    bar.lineStyle(1, 0x765333, 0.8).lineBetween(100, 151, 220, 151)
    bar.lineStyle(1, 0xd6aa70).lineBetween(100, 151, u, 151)
    bar.strokeCircle(96, 151, 3).lineBetween(224, 153, 224, 146).lineBetween(224, 146, 229, 149)
    bar
      .fillStyle(0xf0d1a0)
      .fillCircle(u, 146, 1.5)
      .fillRect(u - 1, 148, 2, 4)
    bar.lineBetween(u, 151, u - 2, 154).lineBetween(u, 151, u + 2, 154)
  }
}
