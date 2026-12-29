import Phaser from 'phaser'
import { torch } from '../art/World'
import type { GameScene } from './GameScene'
export class Weather {
  fx: Phaser.GameObjects.Graphics
  mist: Phaser.GameObjects.Graphics
  chase = 0
  block?: Phaser.GameObjects.Rectangle
  constructor(public s: GameScene) {
    this.fx = s.add.graphics().setDepth(17).setScrollFactor(0)
    this.mist = s.add.graphics().setDepth(-5).setScrollFactor(0)
    const id = s.chapter,
      l = s.level
    if (id === 1) {
      const box = (this.block = s.add
        .rectangle(542, 125, 26, 26, 0x583533)
        .setStrokeStyle(2, 0xcb814b)
        .setDepth(6))
      s.physics.add.existing(box)
      const body = box.body as Phaser.Physics.Arcade.Body
      body.setAllowGravity(false).setImmovable(true)
      s.physics.add.collider(s.hero, box)
      const a = s.add.graphics()
      a.fillStyle(0x311926)
        .fillRect(677, 41, 3, 36)
        .fillRect(706, 41, 3, 36)
        .fillRect(671, 40, 43, 4)
        .fillRect(674, 65, 40, 11)
      a.fillStyle(0xe49855).fillRect(673, 64, 41, 2).fillRect(692, 43, 1, 18)
    }
    if (id === 2) torch(s, 698, 100, true)
    if (id !== 3) {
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
    if (id === 1 && this.block) {
      const body = this.block.body as Phaser.Physics.Arcade.Body
      const pushing = p.body.touching.right && p.x < this.block.x && p.right
      body.setVelocityX(pushing && this.block.x < 640 ? 36 : 0)
      if (this.block.x > 641) body.reset(641, 125)
    }
    if (id === 0) {
      for (const [x0, h] of [
        [125, 139],
        [405, 135],
        [658, 128],
        [795, 128],
      ]) {
        const x = Math.round(x0 + 30 * Math.sin(t / 740 + x0)),
          a = x - Math.round(cam.scrollX),
          live = (t + x0 * 33) % 2800 < 1280
        b.fillStyle(0x191828)
          .fillRect(a - 17, 97, 34, 4)
          .fillRect(a - 12, 101, 25, 3)
          .fillRect(a - 1, 78, 2, 21)
        b.fillTriangle(a + 1, 79, a + 1, 94, a + 12, 94)
        g.fillStyle(0xffb344, live ? 0.92 : 0.21).fillRect(a - 1, 100, 3, h - 100)
        if (live && Math.abs(p.x - x) < 6 && p.y > 105) p.hurt(-1)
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
