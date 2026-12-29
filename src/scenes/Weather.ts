import Phaser from 'phaser'
import { torch } from '../art/World'
import type { GameScene } from './GameScene'
export class Weather {
  fx: Phaser.GameObjects.Graphics
  mist: Phaser.GameObjects.Graphics
  chase = 0
  constructor(public s: GameScene) {
    this.fx = s.add.graphics().setDepth(17).setScrollFactor(0)
    this.mist = s.add.graphics().setDepth(-5).setScrollFactor(0)
    const id = s.chapter,
      l = s.level
    if (id === 2) torch(s, 698, 100, true)
    if (id !== 3 && id !== 0) {
      const a = s.add
        .graphics()
        .setPosition(l.width - 19, l.exit)
        .setDepth(3)
      a.fillStyle(0x251827).fillRect(-10, -36, 20, 36)
      a.fillStyle(0xf0ab50).fillRect(-11, -37, 22, 2).fillRect(-9, -33, 1, 33).fillRect(8, -33, 1, 33)
      a.fillStyle(0xffd679)
      for (let i = -4; i <= 4; i++) a.fillRect(3 - Math.abs(i), -16 + i, 2, 1)
    }
  }
  tick(t: number) {
    const s = this.s,
      id = s.chapter,
      p = s.hero,
      cam = s.cameras.main,
      g = this.fx.clear(),
      b = this.mist.clear()
    if (id === 3) b.fillStyle(0xef3d24, 0.035 + 0.025 * Math.sin(t / 1510)).fillRect(0, 0, 320, 180)
    for (let i = 0; i < 88; i++) {
      const x = Math.floor(
          (i * 113 + 320 - ((t * (id === 2 ? 0.1 : 0.01) * (1 + (i % 4))) % 320)) % 320,
        ),
        y = Math.floor((i * 41 + t * 0.012 * (1 + (i % 3))) % 180)
      g.fillStyle(i % 3 ? 0xf4b75e : 0xf4ccb4, 0.22 + (i % 4) * 0.08).fillRect(
        x,
        y,
        id === 2 ? 3 : i % 5 ? 0.5 : 1,
        i % 7 ? 0.5 : 1,
      )
      if (id === 3 && i % 6 === 0) {
        g.fillStyle(0x21172a)
          .fillRect(x, y, 3, 1)
          .fillRect(x + 1, y + Math.round(Math.sin(t * 0.02 + i)), 1, 1)
      }
    }
    if (id === 4) {
      this.chase = Math.max(0, t - 1900) * 0.069
      const scroll = Math.max(this.chase - 20, p.x - 162)
      cam.setScroll(Math.min(scroll, s.level.width - 320), 0)
      if (p.x < this.chase) this.s.die()
      const u = Math.round(this.chase - cam.scrollX)
      for (let i = 0; i < 2; i++) {
        const x = u - i * 25
        g.fillStyle(0x181321)
          .fillRect(x - 12, 125, 16, 8)
          .fillRect(x - 8, 113, 4, 12)
          .fillRect(x - 5, 117, 9, 2)
          .fillRect(x + 2, 108, 1, 26)
        g.fillCircle(x - 4, 135, 6)
        g.fillStyle(0xad5133).fillCircle(x - 4, 135, 3)
        g.fillStyle(0x211629)
          .fillRect(x + 3, 126, 12, 6)
          .fillRect(x + 11, 121, 4, 8)
          .fillRect(x + 12, 121, 6, 3)
        for (const leg of [4, 11])
          g.fillRect(x + leg, 131, 2, 4 + Math.round(Math.sin(t / 60 + leg) * 2))
      }
      for (const d of [-1, 1])
        for (let y = 0; y < 150; y++) {
          const w = Math.floor(30 + Math.sin(t * 0.005 + y * 0.16) * 6 + (150 - y) * 0.37)
          const x = d === 1 ? 320 - w : 0
          b.fillStyle(0x123046).fillRect(x, y, w, 1)
          for (let j = 0; j < 5; j++) {
            const a = d === 1 ? 320 - w : w
            b.fillStyle(j === 0 ? 0xa9e7de : 0x21657a).fillRect(
              a + d * (j * 13 + Math.floor(4 * Math.cos(y * 0.13 + j + t * 0.003))),
              y,
              2,
              1,
            )
          }
        }
    }
  }
}
