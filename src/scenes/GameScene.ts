import { Sea } from './Sea'
import { seaTerrain, shoreBackdrop } from '../art/Sea'
import { journeys } from '../levels/journeys'
import { Story, captionBar, pill, titleCard, serif } from './Story'
import { Hazards } from './Hazards'
import { canyonBackdrop } from '../art/Madyan'
import { valleyBackdrop } from '../art/Tuwa'
import { Court, haptic } from './Court'
import { courtBackdrop } from '../art/Court'
import { Tuwa } from './Tuwa'
import { Madyan, bridge } from './Madyan'
import { Nile } from './Nile'
import { camera, image, vignette } from '../art/Finish'
import { HUD, Touch } from '../art/HUD'
import Phaser from 'phaser'
import { Player } from '../entities/Player'
import { Enemy } from '../entities/Enemy'
import { levels, nile, madyan, tuwa, iron, sea, type Level } from '../levels/levelData'
import { finish, state, start, unlockStaff } from '../state/GameState'
import { terrain, torch } from '../art/World'
import { label } from '../art/Font'
import { gold, cream } from '../config'
import { sound, score, duck } from '../utils/AudioSynth'
import { hotkeys, mute, instructions } from './TitleScene'

type Gate = {
  hint: Phaser.GameObjects.Container
  wall: Phaser.GameObjects.Rectangle
  glow: Phaser.GameObjects.Graphics
}
type Snake = {
  x: number
  y: number
  dir: number
  art: Phaser.GameObjects.Graphics
  reflected?: boolean
  wave?: boolean
  arrowSlope?: number
}
export class GameScene extends Phaser.Scene {
  chapter = 0
  level!: Level
  hero!: Player
  foes: Enemy[] = []
  gates: Gate[] = []
  snakes: Snake[] = []
  sea?: Sea
  nile?: Nile
  madyan?: Madyan
  court?: Court
  tuwa?: Tuwa
  hazards?: Hazards
  story!: Story
  locked = false
  approach = false
  jumpHint?: Phaser.GameObjects.Container
  get busy() {
    return (
      this.locked ||
      !!this.story?.modal ||
      this.nile?.busy ||
      this.madyan?.busy ||
      this.tuwa?.busy ||
      this.sea?.busy
    )
  }
  hud!: HUD
  touch?: Touch
  message?: Phaser.GameObjects.Container
  shown = 0
  clock = 0
  freeze = 0
  paused = false
  ended = false
  menu?: Phaser.GameObjects.Container
  victory = false
  pauseIcon!: Phaser.GameObjects.Zone
  lastWind = 0
  panelActions: [string, () => void][] = []
  panelChoice = 0
  buttonLabels: Phaser.GameObjects.Image[] = []
  constructor() {
    super('game')
  }
  create(data?: { splash?: boolean; retry?: boolean }) {
    this.locked = false
    this.jumpHint = undefined
    this.approach = state.approach
    this.sea = undefined
    this.court = undefined
    this.tuwa = undefined
    this.nile = undefined
    this.madyan = undefined
    this.hazards = undefined
    if (data?.splash) this.cameras.main.fadeIn(310, 10, 13, 20)
    this.time.paused = false
    this.tweens.resumeAll()
    this.physics.resume()
    this.chapter = state.chapter
    duck(false)
    score([2, 4].includes(this.chapter) ? null : this.chapter)
    this.events.once('shutdown', () => duck(false))
    this.level = levels[this.chapter]
    const route = journeys[this.chapter]
    if (this.approach) {
      const { floors, enemies, gates } = route
      this.level = {
        ...this.level,
        floors,
        enemies,
        gates,
        height: this.chapter === 2 ? 390 : 180,
        spawn: floors[0][1],
        exit: floors.at(-1)![1],
      }
      if (this.chapter === 1) canyonBackdrop(this, true)
      if (this.chapter === 2) valleyBackdrop(this)
      if (this.chapter === 4) shoreBackdrop(this)
    }
    const l = this.level
    this.foes = []
    this.gates = []
    this.snakes = []
    this.shown = this.clock = this.freeze = this.lastWind = 0
    this.paused = this.ended = this.victory = false
    this.message = this.menu = undefined
    const courtSkies = this.chapter === 3 ? courtBackdrop(this) : undefined
    if (this.chapter >= 3 && !state.staffUnlocked) unlockStaff()
    if (this.approach) {
      if (state.checkpoint && !route.checkpoints.includes(state.checkpoint)) start(this.chapter)
    } else {
      if (this.chapter === 4 && state.checkpoint && !sea.checkpoints.includes(state.checkpoint))
        start(4, 0)
      if (this.chapter === 3 && state.checkpoint && !iron.checkpoints.includes(state.checkpoint))
        start(3, 0)
      if (this.chapter === 1 && state.checkpoint && !madyan.checkpoints.includes(state.checkpoint))
        start(1, state.checkpoint >= 654 ? 1000 : state.checkpoint >= 418 ? 450 : 0)
      if (this.chapter === 0 && state.checkpoint && !nile.checkpoints.includes(state.checkpoint))
        start(0, state.checkpoint >= 602 ? 900 : state.checkpoint >= 311 ? 400 : 0)
      if (this.chapter === 2 && state.checkpoint && !tuwa.checkpoints.includes(state.checkpoint))
        start(2, 0)
    }
    const checkpoint = l.floors.find(([x]) => x === state.checkpoint) ?? l.floors[0]
    this.hero = new Player(this, checkpoint[0] + (checkpoint[0] === 0 ? 42 : 13), checkpoint[1] - 1)
    const solids = this.physics.add.staticGroup()
    const upper = this.approach ? route.upper : []
    for (const floor of this.chapter === 2 && !this.approach ? [] : [...l.floors, ...upper]) {
      const [x, y, w, weak] = floor,
        ledge = upper.includes(floor)
      const height = weak || ledge || this.chapter === 2 ? 14 : l.height - y + 20
      const obj = image(
        this,
        x + w / 2,
        y + height / 2,
        this.chapter === 4
          ? seaTerrain(this, x, w, height, weak)
          : terrain(this, this.chapter, x, w, height, y, weak),
      ).setDepth(4)
      solids.add(obj)
      const body = obj.body as Phaser.Physics.Arcade.StaticBody
      if (this.chapter === 2 || ledge) {
        body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false
      }
      if (weak && this.chapter === 1 && !this.approach) bridge(this, obj, y)
      else if (weak) {
        let falling = false
        this.physics.add.collider(this.hero, obj, () => {
          if (falling || !this.hero.body.blocked.down) return
          falling = true
          this.tweens.add({
            targets: obj,
            alpha: 0.52,
            duration: 70,
            repeat: 4,
            yoyo: true,
          })
          // Only the auto-running chase has enough speed for the short fuse.
          const collapseMs = this.chapter === 4 && !this.approach ? 340 : 720
          this.time.delayedCall(collapseMs, () => {
            this.dust(x + w / 2, y)
            body.enable = false
            obj.setVisible(false)
            this.time.delayedCall(2400, () => {
              body.enable = true
              obj.setVisible(true)
              falling = false
            })
          })
        })
      }
      if (this.chapter === 3 && !weak && !ledge) {
        torch(this, x + 20, y)
        if (w > 145) torch(this, x + w - 22, y)
      }
    }
    this.physics.add.collider(this.hero, solids)
    for (const [kind, x, y] of l.enemies) {
      if (x < checkpoint[0]) continue
      const e = new Enemy(this, kind, x, y)
      this.foes.push(e)
      this.physics.add.collider(e, solids)
    }
    const mobile = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0
    for (const x of l.gates) {
      if (x < checkpoint[0]) continue
      const y = l.floors.find(([a, , w]) => x >= a && x < a + w)![1]
      const wall = this.add.rectangle(x, y - 46, 10, 92, 0x201427, 0.94).setDepth(7)
      this.physics.add.existing(wall, true)
      this.physics.add.collider(this.hero, wall)
      this.gates.push({
        wall,
        glow: this.add.graphics().setDepth(8),
        hint: pill(
          this,
          x,
          y - 101,
          mobile ? (this.chapter === 3 ? 'Hold dash' : 'Pulse') : '[L] Pulse',
        ),
      })
    }
    // Zoom from the upper left. Phaser's clamp uses the viewport midpoint,
    // so offset its bounds by half the difference in viewport and world sizes.
    const cam = camera(this)
    cam.setBounds(160, 90, l.width, l.height)
    cam.roundPixels = true
    if (this.chapter !== 4 || this.approach) cam.startFollow(this.hero, true, 0.14, 0.16, 115, 115)
    cam.setScroll(cam.clampX(this.hero.x - 115), cam.clampY(this.hero.y - 115))
    vignette(this)
    this.hud = new HUD(this)
    this.touch = mobile ? new Touch(this) : undefined
    if (this.chapter === 0) this.nile = new Nile(this)
    if (this.approach) {
      torch(this, 142, l.spawn)
      for (const x of route.checkpoints) torch(this, x + 15, l.floors.find((f) => f[0] === x)![1])
      const first = l.floors[0]
      this.jumpHint = pill(this, first[2] - 12, first[1] - 32, this.touch ? 'Jump' : '[Space] Jump')
    } else {
      if (this.chapter === 1) this.madyan = new Madyan(this)
      if (this.chapter === 2) this.tuwa = new Tuwa(this)
      if (courtSkies) this.court = new Court(this, courtSkies)
      if (this.chapter === 4) {
        this.sea = new Sea(this)
      }
    }
    this.story = new Story(this)
    this.hazards = new Hazards(this)
    this.pauseIcon = this.add
      .zone(305, 13, 24, 22)
      .setScrollFactor(0)
      .setDepth(150)
      .setInteractive({ useHandCursor: true })
    this.pauseIcon.on('pointerdown', () => this.pauseGame())
    this.input.on(
      'pointerdown',
      (p: Phaser.Input.Pointer, targets: Phaser.GameObjects.GameObject[]) => {
        if (
          targets.length === 0 &&
          !this.paused &&
          !this.ended &&
          !p.wasTouch &&
          p.leftButtonDown()
        )
          this.hero.command('KeyJ')
      },
    )
    hotkeys(this, (k) => {
      if (k === 'KeyM') {
        mute()
        return
      }
      if (this.story.modal) {
        if (['KeyE', 'Enter', 'Escape', 'Space'].includes(k)) this.story.close()
        return
      }
      if (this.busy) {
        if (['KeyE', 'Space', 'Escape'].includes(k)) this.sea?.closeInspect()
        return
      }
      if (k === 'KeyE') {
        if (this.story.read()) return
        this.nile?.inspect()
        this.madyan?.inspect()
        this.tuwa?.inspect()
        this.court?.inspect()
        this.sea?.inspect()
      }
      if (this.menu) {
        if (['ArrowUp', 'KeyW', 'ArrowDown', 'KeyS'].includes(k)) {
          this.selectButton(this.panelChoice + (['ArrowUp', 'KeyW'].includes(k) ? -1 : 1))
          sound('nav')
          return
        }
        if (['Enter', 'Space'].includes(k)) {
          this.panelActions[this.panelChoice][1]()
          return
        }
      }
      if (this.ended) {
        if (this.menu && k === 'Escape') this.scene.start('title')
        return
      }
      if (k === 'Escape' || k === 'KeyP') {
        this.pauseGame()
        return
      }
      if (this.paused) {
        if (k === 'KeyR') this.restart()
        if (k === 'KeyQ') this.scene.start('title')
        return
      }
      this.hero.command(k)
    })
    if (!this.approach)
      while (this.shown < l.captions.length && l.captions[this.shown][0] < checkpoint[0])
        this.shown++
    if (this.approach && !state.checkpoint && !data?.retry) titleCard(this)
    if (!this.sea && !this.tuwa && !this.madyan && (!this.nile || this.hero.x < 1350))
      sound('wind', this.nile ? 0.55 : 1)
    this.drawHud()
  }
  restart() {
    start(this.chapter)
    this.scene.restart({})
  }
  proceed() {
    this.scene.restart({ retry: true })
  }
  pauseGame() {
    if (this.ended || this.busy) return
    this.touch?.reset()
    this.paused = !this.paused
    duck(this.paused)
    this.pauseIcon.setActive(!this.paused)
    if (this.paused) {
      this.physics.pause()
      this.time.paused = true
      this.tweens.pauseAll()
      this.panel(
        'Paused',
        this.sea
          ? [
              'AUTO-RUN / A D  ADJUST PACE',
              'SPACE / W  JUMP    SHIFT / C  DASH',
              'L  STAFF PULSE    E  INSPECT',
              'OUTRUN THE CHARIOTS. REACH THE SHORE.',
            ]
          : this.nile
            ? [
                'A / D   MOVE     SPACE   JUMP',
                'S / DOWN   HIDE IN PAPYRUS',
                'SHIFT / C   DASH     E   INSPECT',
                instructions[3],
              ]
            : this.tuwa
              ? [
                  'A / D   MOVE     SPACE   JUMP',
                  'S / DOWN   BRACE BEHIND STONE',
                  'SHIFT / C   DASH     E   INSPECT',
                  'L   STAFF PULSE (AFTER RELIC)',
                ]
              : this.madyan
                ? [
                    instructions[0],
                    instructions[1],
                    'SHIFT / C   DASH     E   INSPECT',
                    'HOLD E + MOVE   PUSH / PULL',
                  ]
                : instructions,
        [
          ['Resume', () => this.pauseGame()],
          ['Restart chapter', () => this.restart()],
          ['Title screen', () => this.scene.start('title')],
        ],
      )
    } else {
      this.menu?.destroy()
      this.menu = undefined
      this.time.paused = false
      this.tweens.resumeAll()
      if (!this.freeze) this.physics.resume()
    }
  }
  selectButton(index: number) {
    const n = this.panelActions.length
    this.panelChoice = (index + n) % n
    this.buttonLabels.forEach((a, i) => a.setAlpha(i === this.panelChoice ? 1 : 0.58))
  }
  panel(heading: string, lines: string[], buttons: [string, () => void][]) {
    this.panelActions = buttons
    this.buttonLabels = []
    const c = (this.menu = this.add.container(0, 0).setScrollFactor(0).setDepth(200))
    c.add(this.add.rectangle(160, 90, 320, 180, 0x12101a, 0.88))
    c.add(label(this, 160, 17, heading, gold, 3))
    lines.forEach((l, i) => c.add(label(this, 160, 43 + 13 * i, l, cream)))
    buttons.forEach(([t, action], i) => {
      const a = label(this, 160, 105 + 21 * i, t, gold, 2).setInteractive({
        useHandCursor: true,
      })
      this.buttonLabels.push(a)
      a.on('pointerover', () => this.selectButton(i))
      a.on('pointerdown', action)
      c.add(a)
    })
    this.selectButton(0)
  }
  die() {
    if (this.ended) return
    if (this.sea) {
      this.sea.reset()
      return
    }
    this.ended = true
    this.physics.pause()
    score(null)
    sound('fallen')
    this.hero.mode = 'Dead'
    this.hero.pose('dead')
    this.hero.setAlpha(1)
    this.time.delayedCall(480, () =>
      this.panel(
        'Fallen',
        ['The road is not yet lost.'],
        [
          ['Retry', () => this.proceed()],
          ['Title screen', () => this.scene.start('title')],
        ],
      ),
    )
  }
  win() {
    if (this.ended) return
    this.ended = this.victory = true
    finish(this.chapter)
    this.physics.pause()
    this.hero.pose('idle')
    this.hero.setAlpha(1)
    this.drawHud()
    score(null)
    sound('victory')
    this.cameras.main.fadeOut(650, 10, 13, 20)
    this.time.delayedCall(680, () => this.scene.restart({ splash: true }))
  }
  caption(text: string, duration = 4000) {
    if (this.message) {
      this.tweens.killTweensOf(this.message)
      if (this.message.active) this.message.destroy()
    }
    this.message = captionBar(this, text, duration)
  }
  floatText(x: number, y: number, text: string, color = '#ffd38b') {
    const t = serif(this, x, y, text, 13, color).setDepth(19).setAlpha(0.95)
    this.tweens.add({
      targets: t,
      y: state.reducedMotion ? y : y - 11,
      alpha: 0,
      duration: state.reducedMotion ? 380 : 560,
      onComplete: () => t.destroy(),
    })
  }
  hurtFlash() {
    const o = this.add.rectangle(160, 90, 320, 180, 0x8f2428, 0).setScrollFactor(0).setDepth(190)
    if (state.reducedMotion) {
      o.setAlpha(0.1)
      this.time.delayedCall(110, () => o.destroy())
      return
    }
    o.setAlpha(0.24)
    this.tweens.add({ targets: o, alpha: 0, duration: 240, onComplete: () => o.destroy() })
  }
  parryBurst(x: number, y: number) {
    const ring = this.add.circle(x, y, 5, 0xffe89a, 0.18).setStrokeStyle(1, 0xffeeaa).setDepth(16)
    this.tweens.add({
      targets: ring,
      scale: state.reducedMotion ? 1.8 : 3.6,
      alpha: 0,
      duration: state.reducedMotion ? 120 : 220,
      onComplete: () => ring.destroy(),
    })
    this.floatText(x, y - 22, 'PARRY', '#ffefb6')
  }
  dust(x: number, y: number) {
    for (let i = 0; i < (state.reducedMotion ? 3 : 7); i++) {
      const obj = this.add.rectangle(x, y, 2 + (i % 3), 1, 0xd58b51).setDepth(14)
      this.tweens.add({
        targets: obj,
        x: x + Math.random() * 22 - 11,
        y: y - Math.random() * 10,
        alpha: 0,
        duration: 180 + Math.random() * 180,
        onComplete: () => obj.destroy(),
      })
    }
  }
  impact(x: number, y: number, heavy: boolean) {
    if (!state.reducedMotion) this.cameras.main.shake(heavy ? 100 : 65, 0.0025)
    if (!state.reducedMotion && (heavy || this.chapter === 3)) {
      this.freeze = Math.max(this.freeze, heavy ? 60 : 45)
      this.physics.pause()
    }
    for (let i = 0; i < (state.reducedMotion ? 2 : heavy ? 14 : 6); i++) {
      const a = Math.random() * 6.28,
        d = 6 + Math.random() * 15
      const o = this.add
        .rectangle(x, y, heavy ? 4 : 2, 1, i % 2 ? 0xffb135 : 0xfff1c1)
        .setRotation(a)
        .setDepth(16)
      this.tweens.add({
        targets: o,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        alpha: 0,
        duration: 210,
        onComplete: () => o.destroy(),
      })
    }
  }
  slash(combo: number) {
    const p = this.hero,
      dir = p.facing,
      a = this.add
        .graphics()
        .setPosition(p.x, p.y - 10)
        .setScale(dir, combo === 2 ? -1 : 1)
        .setDepth(13)
    for (let j = -13; j <= 10; j++) {
      const u = Math.round(Math.sqrt(196 - j * j) * 1.55)
      a.fillStyle(combo === 3 ? 0xffbf4f : 0xffefce).fillRect(
        u + 3,
        j,
        1 + Math.floor((j + 14) / 7),
        1,
      )
    }
    this.tweens.add({
      targets: a,
      alpha: 0,
      duration: 125,
      onComplete: () => a.destroy(),
    })
    for (const e of this.foes) {
      const dx = (e.x - p.x) * dir
      if (e.active && dx >= -8 && dx <= 33 && Math.abs(e.y - p.y) < 25)
        e.damage(combo === 3 ? 3 : 1, dir, combo === 3)
    }
  }
  pulse() {
    this.sea?.pulse()
    const p = this.hero,
      x = p.x,
      y = p.y - 12
    const ring = this.add.circle(x, y, 9, 0xffc346, 0.19).setStrokeStyle(1, 0xffe89a).setDepth(15)
    if (!state.reducedMotion && p.body.blocked.down)
      for (const d of [-1, 1]) this.dust(x + 18 * d, p.y)
    this.tweens.add({
      targets: ring,
      scale: state.reducedMotion ? 2.5 : 7,
      alpha: 0,
      duration: state.reducedMotion ? 140 : 320,
      onComplete: () => ring.destroy(),
    })
    for (const gate of this.gates)
      if (
        gate.wall.active &&
        Math.abs(gate.wall.x - x) < 64 &&
        Math.abs(gate.wall.y + 46 - p.y) < 54
      ) {
        this.impact(gate.wall.x, y, true)
        haptic()
        this.dust(gate.wall.x, p.y)
        gate.wall.destroy()
        gate.glow.destroy()
        gate.hint.destroy()
      }
    for (const e of this.foes)
      if (e.active && Math.abs(e.x - x) < 64 && Math.abs(e.y - p.y) < 48) {
        if (e.kind !== 'sorcerer') {
          if (e.guarding) e.strain(3)
          continue
        }
        e.stun(900)
        e.damage(e.hp, e.x > x ? 1 : -1, true)
        haptic()
      }
    for (const n of this.snakes)
      if (n.art.active && Math.abs(n.x - x) < 64 && Math.abs(n.y - p.y) < 40) {
        n.dir = n.x < x ? -1 : 1
        n.reflected = true
        this.impact(n.x, n.y - 5, false)
        haptic()
      }
  }
  serpent(x: number, y: number, dir: number, wave = false) {
    this.snakes.push({
      x,
      y,
      dir,
      wave,
      art: this.add.graphics().setDepth(10),
    })
  }
  arrow(x: number, y: number, tx: number, ty: number) {
    const dir = tx < x ? -1 : 1
    this.snakes.push({
      x,
      y,
      dir,
      arrowSlope: ((ty - y) * dir) / Math.max(20, Math.abs(tx - x)),
      art: this.add.graphics().setDepth(10),
    })
  }
  projectiles(dt: number) {
    const p = this.hero
    this.snakes = this.snakes.filter((n) => {
      if (!n.art.active) return false
      const g = n.art.clear()
      if (n.arrowSlope !== undefined) {
        const dx = n.dir * dt * 0.145
        n.x += dx
        n.y += dx * n.arrowSlope
        g.lineStyle(1, n.reflected ? 0xffee99 : 0xe4ad69).lineBetween(
          n.x,
          n.y,
          n.x - 14 * n.dir,
          n.y - 14 * n.dir * n.arrowSlope,
        )
        g.fillStyle(0xfff0bb).fillTriangle(
          n.x + 3 * n.dir,
          n.y,
          n.x - 2 * n.dir,
          n.y - 2,
          n.x - 2 * n.dir,
          n.y + 2,
        )
      } else {
        n.x += n.dir * dt * 0.09
        for (let i = 0; i < 16; i++) {
          const u = Math.round(n.x - i * n.dir),
            v = Math.round(n.y - 5 + 2 * Math.sin(i * 0.54 + this.clock * 0.016))
          g.fillStyle(n.reflected ? 0xa87330 : n.wave ? 0x6e4c36 : 0x210f2a).fillRect(u, v, 2, 4)
          g.fillStyle(
            n.reflected ? 0xffe89a : n.wave ? 0xb18c60 : i === 1 ? 0xffb43c : 0xcd68af,
          ).fillRect(u, v, 1, 1)
        }
      }
      if (n.reflected) {
        const target = this.foes.find(
          (e) =>
            e.active &&
            (e.kind !== 'champion' || e.activeBoss) &&
            Math.abs(n.x - e.x) < 13 &&
            Math.abs(n.y - e.y) < 24,
        )
        if (target) {
          target.damage(2, n.dir, true)
          n.art.destroy()
          return false
        }
      } else if (
        Math.abs(n.x - p.x) < 7 &&
        (n.arrowSlope === undefined ? Math.abs(n.y - p.y) < 16 : Math.abs(n.y - p.y + 10) < 11)
      ) {
        if (p.guard()) {
          n.dir *= -1
          n.reflected = true
        } else {
          p.hurt(n.dir)
          n.art.destroy()
          return false
        }
      }
      if (Math.abs(n.x - p.x) > 350) {
        n.art.destroy()
        return false
      }
      return true
    })
  }
  drawHud() {
    const boss = this.foes.find(
      (e) => e.active && (e.activeBoss || (e.mini && Math.abs(e.x - this.hero.x) < 160)),
    )
    if (boss && !this.ended) score('boss')
    else if (this.approach && !this.ended && (this.chapter === 1 || this.chapter === 3))
      score(this.chapter)
    this.hud.draw(this.hero, boss)
  }
  update(_: number, delta: number) {
    if (this.paused || this.story.modal) return
    if (this.locked) {
      this.nile?.water(this.time.now)
      return
    }
    const dt = Math.min(45, delta)
    if (this.sea && (this.ended || this.busy)) {
      if (!this.sea.reading && !this.sea.resetting) this.clock += dt
      this.sea.tick(this.clock, dt)
      return
    }
    if (this.ended || this.busy) return
    if (this.freeze > 0) {
      this.freeze = Math.max(0, this.freeze - dt)
      if (!this.freeze) this.physics.resume()
      return
    }
    this.clock += dt
    const p = this.hero,
      l = this.level
    if (!this.sea && !this.tuwa && !this.madyan && this.clock - this.lastWind > 6500) {
      if (!this.nile || p.x < 1350)
        sound(
          this.chapter === 3 && Math.random() < 0.45 ? 'thunder' : 'wind',
          this.nile ? Math.min(0.6, (1350 - p.x) / 200) : 1,
        )
      this.lastWind = this.clock
    }
    if (p.x < 6) p.setX(6)
    if (p.x > l.width - 6) p.setX(l.width - 6)
    if (p.y > l.height + 14 || p.y > this.cameras.main.scrollY + 202) {
      this.die()
      return
    }
    p.tick(dt, this.clock)
    for (const e of this.foes) if (e.active && !this.ended) e.tick(dt, this.clock)
    if (this.ended) return
    this.projectiles(dt)
    if (this.ended) return
    this.story.tick()
    this.hazards?.tick(dt)
    if (this.ended) return
    if (this.nile) {
      this.nile.tick(this.clock)
      if (this.nile.busy) return
    } else if (this.madyan) {
      this.madyan.tick(this.clock, dt)
      if (this.busy) return
    } else if (this.tuwa) {
      this.tuwa.tick(this.clock, dt)
    } else if (this.court) this.court.tick(this.clock, dt)
    else this.sea?.tick(this.clock, dt)
    this.drawHud()
    for (const { wall, glow, hint } of this.gates)
      if (wall.active) {
        glow.clear()
        for (let j = 0; j < 90; j++) {
          const x = wall.x + Math.round(Math.sin(this.clock * 0.006 + j * 0.17) * 4)
          glow.fillStyle(j % 4 ? 0xb75cb4 : 0xffcc67).fillRect(x, wall.y + 44 - j, 2, 1)
        }
        hint.setVisible(Math.abs(wall.x - p.x) < 64)
      }
    if (this.approach) {
      const route = journeys[this.chapter]
      const mini = this.foes.find((e) => e.mini && e.active)
      if (mini && p.x > l.width - 30) {
        p.setX(l.width - 30)
        p.setVelocityX(0)
      }
      this.jumpHint!.setVisible(Math.abs(p.x - this.jumpHint!.x) < 31 && p.body.blocked.down)
      if (!this.shown && p.x > l.width * 0.37) {
        this.caption(route.caption)
        this.shown++
      }
      if (p.body.blocked.down) {
        for (const x of route.checkpoints) {
          if (
            x > state.checkpoint &&
            p.x >= x &&
            p.x < x + 80 &&
            Math.abs(p.y - l.floors.find((f) => f[0] === x)![1]) < 2
          ) {
            start(this.chapter, x, true)
            if (this.chapter === 1 || this.chapter === 3) p.restore()
            sound('chime')
          }
        }
        if (
          !mini &&
          p.x >= l.width - 20 &&
          p.y <= l.exit + 2 &&
          !this.gates.some((g) => g.wall.active)
        ) {
          this.locked = true
          this.physics.pause()
          this.touch?.reset()
          start(this.chapter, 0)
          this.cameras.main.fadeOut(420, 10, 13, 20)
          this.time.delayedCall(450, () => this.scene.restart({ splash: true }))
        }
      }
      return
    }
    if (this.tuwa || this.sea) return
    if (
      this.shown < (this.nile || this.madyan ? 2 : l.captions.length) &&
      p.x >= l.captions[this.shown][0] &&
      this.clock > 1600 &&
      (!!this.nile || !!this.madyan || this.shown === 0 || this.clock > 4100)
    ) {
      this.caption(l.captions[this.shown++][1], this.nile || this.madyan ? 4700 : 2950)
    }
  }
}
