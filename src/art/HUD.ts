import Phaser from 'phaser'
import { state, rules } from '../state/GameState'
import { Pixels } from './Pixels'
import { image, jewel, circle, bronze, frame, type } from './Finish'
import { ink, cream, gold } from '../config'
import type { GameScene } from '../scenes/GameScene'
import type { Player } from '../entities/Player'
import type { Enemy } from '../entities/Enemy'
function status(hp: number, charges: number, lit: boolean) {
  const p = new Pixels(176, 52)
  frame(p, 20, 10, 143, 18)
  p.rect(32, 15, 125, 8, '#391b21')
  const segment = 120 / rules().hp
  for (let i = 0; i < hp; i++)
    for (let j = 0; j < 8; j++)
      p.rect(
        36 + i * segment,
        15 + j,
        segment - 1,
        1,
        ['#af754b', '#fff4cb', '#fff7df', '#ecdcb3', '#dfca9e', '#d5b78f', '#bb8c61', '#89553d'][j],
      )
  for (let i = 0; i < rules().charges; i++) {
    const x = 39 + i * 24
    p.poly([x, 29, x + 24, 29, x + 19, 37, x + 4, 37], bronze[2])
    p.poly([x + 2, 30, x + 22, 30, x + 18, 36, x + 5, 36], ink)
    if (i < charges) {
      p.poly([x + 4, 31, x + 20, 31, x + 17, 35, x + 6, 35], gold)
      p.rect(x + 6, 31, 13, 1, cream)
    }
  }
  for (let i = 0; i < 4; i++) {
    p.line(112, 29 + i * 2, 144 - i * 7, 29 + i * 2, bronze[3 - i])
    p.dot(145 - i * 7, 29 + i * 2, cream)
  }
  jewel(p, 163, 19, 7)
  jewel(p, 93, 9, 5)
  p.line(43, 8, 142, 8, bronze[1])
  p.disc(23, 22, 21, ink)
  for (const rad of [20, 18, 15, 13]) circle(p, 23, 22, rad, bronze[(rad % 3) + 1])
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    jewel(p, Math.round(23 + Math.cos(a) * 18), Math.round(22 + Math.sin(a) * 18), i % 3 ? 2 : 4)
  }
  const c = lit ? '#ffcc60' : '#805d46'
  p.rect(22, 17, 2, 16, c)
  p.rect(18, 21, 10, 2, c)
  circle(p, 23, 15, 4, c)
  p.disc(23, 15, 2, lit ? cream : bronze[1])
  p.line(19, 28, 23, 33, c)
  p.line(23, 33, 27, 28, c)
  p.dot(23, 35, cream)
  jewel(p, 23, 44, 5)
  return p
}
function bossBar(boss: Enemy) {
  const { hp, maxHp: max } = boss
  const p = new Pixels(272, 48)
  const name = type(
    boss.kind === 'warden'
      ? 'Ravine Warden'
      : boss.kind === 'marshal'
        ? 'Iron Marshal'
        : `Royal Champion ${['I', 'II', 'III'][boss.stage - 1]}`,
    16,
    2,
    cream,
    gold,
    true,
  )
  p.paint(name, (272 - name.w) / 2, 0)
  frame(p, 17, 20, 238, 13)
  for (let i = 0; i < 6; i++)
    p.rect(
      22,
      23 + i,
      Math.round((228 * hp) / max),
      1,
      ['#7c1923', '#ff8a59', '#d54035', '#b52a2c', '#982329', '#6d1a21'][i],
    )
  for (const d of [-1, 1]) {
    const x = 136 + d * 118
    jewel(p, x, 26, 9)
    for (let i = 0; i < 4; i++)
      p.line(x + d * 3, 23 + i * 2, x + d * (17 - i * 3), 15 + i * 4, bronze[4 - i])
    p.line(x, 34, x - d * 93, 34, bronze[1])
    p.line(x, 35, x - d * 30, 37, bronze[2])
  }
  jewel(p, 136, 35, 6)
  return p
}
const actions = ['left', 'right', 'Space', 'KeyJ', 'KeyK', 'KeyC', 'KeyL', 'hide', 'pause'] as const
type Action = (typeof actions)[number]
export function control(a: Action) {
  const p = new Pixels(48, 48)
  p.disc(24, 24, 22, '#140f19')
  circle(p, 24, 24, 21, '#ffca72')
  circle(p, 24, 24, 19, '#995631')
  for (let i = 0; i < 4; i++)
    jewel(
      p,
      Math.round(24 + 21 * Math.sin((i * Math.PI) / 2)),
      Math.round(24 + 21 * Math.cos((i * Math.PI) / 2)),
      2,
    )
  const c = '#ffe1a0'
  switch (a) {
    case 'left':
    case 'right':
    case 'KeyC': {
      const d = a === 'left' ? -1 : 1
      for (const x of a === 'KeyC' ? [19, 27] : [24])
        p.poly(
          [x - d * 6, 14, x + d * 5, 24, x - d * 6, 35, x - d * 6, 30, x + d, 24, x - d * 6, 18],
          c,
        )
      break
    }
    case 'hide':
      p.line(12, 19, 24, 26, c)
      p.line(24, 26, 36, 19, c)
      p.line(12, 20, 24, 27, c)
      p.line(24, 27, 36, 20, c)
      for (let i = 0; i < 5; i++)
        p.line(14 + 5 * i, 22 + Math.min(i, 4 - i) * 3, 12 + 6 * i, 26 + Math.min(i, 4 - i) * 3, c)
      break
    case 'pause':
      p.rect(17, 15, 4, 18, c)
      p.rect(27, 15, 4, 18, c)
      break
    case 'Space':
      p.poly([13, 25, 24, 13, 35, 25, 26, 21, 26, 34, 22, 34, 22, 21], c)
      break
    case 'KeyJ':
      p.poly([18, 27, 31, 14, 36, 12, 34, 18, 21, 30], c)
      p.line(14, 23, 25, 34, c)
      p.line(20, 28, 14, 34, c)
      p.disc(14, 34, 2, c)
      break
    case 'KeyK':
      p.poly([14, 17, 24, 13, 34, 17, 32, 29, 24, 36, 16, 29], c)
      p.poly([17, 19, 24, 16, 31, 19, 29, 28, 24, 33, 19, 28], ink)
      p.rect(23, 18, 2, 13, c)
      break
    case 'KeyL':
      circle(p, 24, 17, 5, c)
      p.rect(23, 22, 2, 14, c)
      p.rect(17, 24, 14, 2, c)
      break
  }
  return p
}
export class HUD {
  pause: Phaser.GameObjects.Image
  health: Phaser.GameObjects.Image
  boss: Phaser.GameObjects.Image
  constructor(public s: GameScene) {
    control('pause').save(s, 'pause')
    this.pause = image(s, 305, 14, 'pause').setScrollFactor(0).setDepth(106).setScale(0.36)
    this.health = image(s, 4, 3, 'pause').setOrigin(0).setScrollFactor(0).setDepth(105)
    this.boss = image(s, 160, 5, 'pause').setOrigin(0.5, 0).setScrollFactor(0).setDepth(105)
  }
  draw(p: Player, boss?: Enemy) {
    const lit = this.s.chapter >= 2 && state.staffUnlocked && p.relic <= 0,
      key = ['relic', state.difficulty, lit, p.hp, p.charges].join('-')
    if (!this.s.textures.exists(key)) status(p.hp, p.charges, lit).save(this.s, key)
    this.health.setTexture(key)
    this.health.setAlpha(
      p.hp === 1 ? (state.reducedMotion ? 0.84 : 0.72 + 0.28 * Math.sin(this.s.clock / 120)) : 1,
    )
    this.boss.setVisible(!!boss)
    if (boss) {
      const k = [boss.kind, 'bar', boss.maxHp, boss.hp].join('-')
      if (!this.s.textures.exists(k)) bossBar(boss).save(this.s, k)
      this.boss.setTexture(k)
    }
  }
}
export class Touch {
  buttons = new Map<Action, Phaser.GameObjects.Image>()
  pressed = new Map<number, Action>()
  private heldPulse = new Set<number>()
  private pulseTimers = new Map<number, Phaser.Time.TimerEvent>()
  constructor(public s: GameScene) {
    const positions = [
      [19, 159],
      [51, 159],
      [298, 123],
      [296, 157],
      [264, 157],
      [233, 157],
      [266, 123],
    ]
    positions.forEach(([x, y], i) => {
      if (s.chapter === 4 && [3, 4].includes(i)) return
      if (s.chapter === 3 && i === 6) return
      if ([0, 2].includes(s.chapter) && i === 4) return
      if (s.chapter === 0 && i === 6) return
      const a = [0, 2].includes(s.chapter) && i === 3 ? 'hide' : actions[i]
      if (a === 'KeyL' && s.chapter < 2) return
      if (s.chapter === 3) {
        if (i === 2) {
          x = 298
          y = 121
        }
        if (i === 3) {
          x = 296
          y = 155
        }
        if (i === 4) {
          x = 263
          y = 139
        }
        if (i === 5) {
          x = 230
          y = 157
        }
      }
      if (s.chapter === 4) {
        if (i === 2) {
          x = 298
          y = 123
        }
        if (i === 5) {
          x = 236
          y = 157
        }
        if (i === 6) {
          x = 270
          y = 145
        }
      }
      const key = 'pad-' + a
      if (!s.textures.exists(key)) control(a).save(s, key)
      const button = image(s, [0, 2].includes(s.chapter) && i === 5 ? 264 : x, y, key)
        .setScrollFactor(0)
        .setDepth(123)
        .setScale(0.64)
        .setAlpha(0.5)
        .setInteractive()
      if (a === 'KeyL') button.setVisible(state.staffUnlocked)
      this.buttons.set(a, button)
      button.on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (s.ended || s.paused || s.busy) return
        this.pressed.set(p.id, a)
        button.setAlpha(1)
        if (s.chapter === 3 && a === 'KeyC') {
          this.pulseTimers.get(p.id)?.remove()
          this.pulseTimers.set(
            p.id,
            s.time.delayedCall(280, () => {
              if (this.pressed.get(p.id) !== a || s.paused || s.ended) return
              this.heldPulse.add(p.id)
              s.hero.command('KeyL')
            }),
          )
        } else s.hero.command(a)
      })
    })
    const up = (p: Phaser.Input.Pointer) => {
      const a = this.pressed.get(p.id)
      if (s.chapter === 3 && a === 'KeyC' && !this.heldPulse.has(p.id) && !s.paused && !s.ended)
        s.hero.command('KeyC')
      this.pulseTimers.get(p.id)?.remove()
      this.pulseTimers.delete(p.id)
      this.heldPulse.delete(p.id)
      this.pressed.delete(p.id)
      if (a && !this.held(a)) this.buttons.get(a)?.setAlpha(0.5)
    }
    s.input.on('pointerup', up)
    s.input.on('pointerupoutside', up)
    s.input.on('gameout', () => this.reset())
    s.game.events.on('blur', this.reset, this)
    s.events.once('shutdown', () => s.game.events.off('blur', this.reset, this))
  }
  reset() {
    this.pressed.clear()
    this.heldPulse.clear()
    this.pulseTimers.forEach((timer) => timer.remove())
    this.pulseTimers.clear()
    this.buttons.forEach((b) => b.setAlpha(0.5))
  }
  held(a: Action) {
    for (const k of this.pressed.values()) if (a === k) return true
    return false
  }
}
