import type Phaser from 'phaser'
import type { GameScene } from './GameScene'
import { state } from '../state/GameState'
import { sound } from '../utils/AudioSynth'

export type HazardKind = 'flame' | 'rock' | 'lightning'
type Plan = { approach: [HazardKind, number][]; main: [HazardKind, number][] }
type Hazard = {
  kind: HazardKind
  x: number
  y: number
  phase: 'idle' | 'warn' | 'active' | 'cool'
  timer: number
  fall?: number
}

// Each chapter adds readable, telegraphed terrain hazards on both its approach
// and its main route. Positions sit on ordinary floor segments and cycle slowly
// enough for a careful player to time them.
export const hazardPlans: Plan[] = [
  {
    approach: [
      ['flame', 485],
      ['flame', 1065],
      ['flame', 1330],
    ],
    main: [
      ['flame', 605],
      ['flame', 1038],
      ['flame', 1410],
    ],
  },
  {
    approach: [
      ['rock', 545],
      ['rock', 1175],
    ],
    main: [
      ['rock', 520],
      ['rock', 1055],
    ],
  },
  {
    approach: [
      ['rock', 360],
      ['rock', 575],
      ['rock', 970],
    ],
    main: [
      ['rock', 225],
      ['rock', 565],
    ],
  },
  {
    approach: [
      ['flame', 475],
      ['flame', 1110],
      ['flame', 1400],
    ],
    main: [
      ['flame', 455],
      ['flame', 900],
      ['flame', 1285],
      ['flame', 1590],
    ],
  },
  {
    approach: [
      ['lightning', 555],
      ['lightning', 905],
      ['lightning', 1650],
      ['lightning', 2060],
    ],
    main: [
      ['lightning', 540],
      ['lightning', 940],
      ['lightning', 1665],
      ['lightning', 2070],
    ],
  },
]

const cycles: Record<HazardKind, { warn: number; active: number; cool: number; range: number }> = {
  flame: { warn: 650, active: 620, cool: 2800, range: 175 },
  rock: { warn: 720, active: 430, cool: 2500, range: 92 },
  lightning: { warn: 780, active: 190, cool: 2900, range: 88 },
}

export class Hazards {
  list: Hazard[] = []
  private art: Phaser.GameObjects.Graphics
  constructor(public s: GameScene) {
    this.art = s.add.graphics().setDepth(14)
    const plan = hazardPlans[s.chapter]
    if (!plan) return
    const entries = s.approach ? plan.approach : plan.main
    for (const [kind, x] of entries) {
      const floor = s.level.floors.find(([left, , w]) => x >= left && x < left + w)
      if (!floor) continue
      this.list.push({ kind, x, y: floor[1], phase: 'idle', timer: 0 })
    }
  }
  private trigger(h: Hazard) {
    const c = cycles[h.kind]
    h.phase = 'warn'
    h.timer = c.warn
    if (h.kind === 'rock') h.fall = 0
  }
  tick(dt: number) {
    const p = this.s.hero
    const g = this.art.clear()
    for (const h of this.list) {
      const c = cycles[h.kind]
      const dist = Math.abs(p.x - h.x)
      const near = dist < c.range && Math.abs(p.y - h.y) < 90
      if (h.phase === 'idle' && near) this.trigger(h)
      else if (h.phase === 'warn') {
        h.timer -= dt
        if (h.timer <= 0) {
          h.phase = 'active'
          h.timer = c.active
          if (h.kind === 'rock') h.fall = 0
          if (h.kind === 'lightning' && !state.reducedMotion)
            this.s.cameras.main.flash(70, 190, 210, 235, false)
          if (h.kind === 'rock') sound('rockfall')
          if (h.kind === 'lightning') sound('thunder', 0.35)
        }
      } else if (h.phase === 'active') {
        h.timer -= dt
        if (h.kind === 'rock' && h.fall !== undefined) {
          h.fall = Math.min(140, h.fall + dt * 0.34)
          if (h.fall >= 140) {
            h.timer = 0
            this.s.dust(h.x, h.y)
          }
        }
        if (h.timer <= 0) {
          h.phase = 'cool'
          h.timer = c.cool
        }
      } else if (h.phase === 'cool') {
        h.timer -= dt
        if (h.timer <= 0) h.phase = 'idle'
      }
      this.hitTest(h)
      this.draw(g, h, dist)
    }
  }
  private hitTest(h: Hazard) {
    if (h.phase !== 'active') return
    const p = this.s.hero
    if (p.invuln > 0 || !p.hp) return
    const dx = Math.abs(p.x - h.x)
    if (h.kind === 'rock') {
      const ry = h.y - 140 + (h.fall ?? 0)
      if (dx < 14 && Math.abs(p.y - 10 - ry) < 18) {
        if (this.s.chapter === 2) {
          if (!p.crouching && !state.equipped.includes(2)) {
            p.recharge = 0
            p.charges = Math.max(0, p.charges - 1)
            this.s.floatText(p.x, p.y - 32, 'FROST', '#bfd7ff')
          }
          h.phase = 'cool'
          h.timer = cycles.rock.cool
        } else p.hurt(p.x < h.x ? -1 : 1)
      }
    } else if (h.kind === 'lightning') {
      if (dx < 13 && Math.abs(p.y - h.y) < 54) {
        if (this.s.sea) this.s.sea.hit()
        else p.hurt(p.x < h.x ? -1 : 1)
      }
    } else if (dx < 13 && Math.abs(p.y - h.y) < 18) {
      p.hurt(p.x < h.x ? -1 : 1)
    }
  }
  private draw(g: Phaser.GameObjects.Graphics, h: Hazard, dist: number) {
    const t = this.s.clock
    if (h.kind === 'flame') {
      g.fillStyle(0x2b1b18).fillRect(h.x - 7, h.y - 4, 14, 4)
      g.fillStyle(0x8f5c35).fillRect(h.x - 5, h.y - 5, 10, 1)
      if (h.phase === 'warn') {
        const f = 1 - h.timer / cycles.flame.warn
        g.fillStyle(0xff7a36, 0.35 + f * 0.35).fillTriangle(
          h.x - 3,
          h.y - 4,
          h.x + 3,
          h.y - 4,
          h.x,
          h.y - 7 - f * 5,
        )
      } else if (h.phase === 'active') {
        const n = state.reducedMotion ? 3 : 7
        for (let i = 0; i < n; i++) {
          const ox = (i - (n - 1) / 2) * 2.4
          const lean = state.reducedMotion ? 0 : Math.sin(t / 55 + i) * 2
          const height = 22 + (i % 3) * 5
          g.fillStyle(i % 2 ? 0xff7d2c : 0xffcf5e).fillTriangle(
            h.x + ox - 2,
            h.y - 4,
            h.x + ox + 2,
            h.y - 4,
            h.x + ox + lean,
            h.y - 4 - height,
          )
        }
        g.fillStyle(0xfff1c1).fillRect(h.x - 1, h.y - 12, 2, 8)
      }
      if ((h.phase === 'warn' || dist < 130) && h.phase !== 'active')
        g.lineStyle(1, 0xffb15a, 0.35).strokeEllipse(h.x, h.y, 22, 4)
    } else if (h.kind === 'rock') {
      if (h.phase === 'warn') {
        const f = 1 - h.timer / cycles.rock.warn
        g.lineStyle(1, 0xffca7a, 0.25 + f * 0.35).strokeEllipse(h.x, h.y, 26, 5)
        g.lineStyle(1, 0xffca7a, 0.2 + f * 0.3).lineBetween(h.x, h.y - 115, h.x, h.y - 6)
        g.fillStyle(0xffd38b, 0.5 + f * 0.4).fillTriangle(
          h.x - 4,
          h.y - 112,
          h.x + 4,
          h.y - 112,
          h.x,
          h.y - 119,
        )
      } else if (h.phase === 'active') {
        const ry = h.y - 140 + (h.fall ?? 0)
        const ice = this.s.chapter === 2
        g.fillStyle(ice ? 0x7191b2 : 0x5f4937).fillTriangle(
          h.x - 9,
          ry - 6,
          h.x + 8,
          ry - 8,
          h.x + 2,
          ry + 6,
        )
        g.fillStyle(ice ? 0xdfeeff : 0xa5774a).fillTriangle(
          h.x - 5,
          ry - 4,
          h.x + 6,
          ry - 6,
          h.x,
          ry + 3,
        )
        g.fillStyle(0x35261f).fillRect(h.x - 12, h.y - 2, 24, 2)
      }
    } else {
      if (h.phase === 'warn') {
        const f = 1 - h.timer / cycles.lightning.warn
        g.lineStyle(1, 0xbfd7ff, 0.25 + f * 0.45)
        g.lineBetween(h.x, h.y - 130, h.x + 4, h.y - 70)
        g.lineBetween(h.x + 4, h.y - 70, h.x - 3, h.y - 24)
        g.lineBetween(h.x - 3, h.y - 24, h.x, h.y)
        g.lineStyle(1, 0xbfd7ff, 0.4).strokeEllipse(h.x, h.y, 30, 5)
      } else if (h.phase === 'active') {
        g.lineStyle(2, 0xeaf4ff, 0.95)
        let px = h.x
        for (let y = h.y - 130; y <= h.y; y += 14) {
          const next =
            h.x + Math.round(Math.sin(y * 0.27 + (state.reducedMotion ? 0 : t * 0.05)) * 7)
          g.lineBetween(px, y, next, y + 14)
          px = next
        }
        g.lineStyle(4, 0x9fbfff, 0.35).lineBetween(h.x, h.y - 120, h.x, h.y)
        g.fillStyle(0xdfeeff, 0.55).fillEllipse(h.x, h.y - 8, 28, 8)
      }
    }
  }
}
