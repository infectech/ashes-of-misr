import Phaser from 'phaser'
import { Pixels, blend, rng } from './Pixels'
import { image } from './Finish'

export function seaSky(s: Phaser.Scene, dawn = false) {
  const key = dawn ? 'sea-dawn' : 'sea-midnight'
  if (!s.textures.exists(key)) {
    const p = new Pixels(640, 360),
      r = rng(591)
    const colors = dawn ? ['#12182b', '#5e4652', '#c28e54'] : ['#050811', '#0f1a2e', '#1d3042']
    for (let y = 0; y < 360; y++) {
      const f = y / 359
      p.rect(
        0,
        y,
        640,
        1,
        f < 0.5 ? blend(colors[0], colors[1], f * 2) : blend(colors[1], colors[2], f * 2 - 1),
      )
    }
    p.disc(dawn ? 470 : 410, dawn ? 253 : 62, dawn ? 25 : 17, dawn ? '#dec397' : '#9aafbd')
    if (!dawn) p.disc(404, 56, 16, '#0f1a2e')
    for (let i = 0; i < 6000; i++) {
      const x = r() * 640,
        y = r() * 360
      const f = y / 359
      p.dot(
        x,
        y,
        blend(
          f < 0.5 ? blend(colors[0], colors[1], f * 2) : blend(colors[1], colors[2], f * 2 - 1),
          '#8597a1',
          r() * 0.04,
        ),
      )
    }
    p.save(s, key)
  }
  return image(s, 0, 0, key)
    .setOrigin(0)
    .setScrollFactor(0)
    .setDepth(dawn ? -29 : -30)
}
export function shoreBackdrop(s: Phaser.Scene) {
  seaSky(s)
  const coast = s.add.graphics().setDepth(-25).setScrollFactor(0.18, 0)
  for (let x = -30; x < 800; x += 21) {
    coast.fillStyle(0x0c1522).fillTriangle(x - 36, 113, x, 79 + ((x * x) % 31), x + 46, 113)
  }
  const water = s.add.graphics().setDepth(-20).setScrollFactor(0)
  water.fillStyle(0x11293b).fillRect(0, 109, 320, 71)
  water.fillStyle(0x3f6173).fillRect(0, 109, 320, 0.5)
  const shimmer = s.add.graphics().setDepth(-19).setScrollFactor(0)
  const random = rng(726)
  for (let i = 0; i < 320; i++) {
    const x = random() * 340 - 10,
      y = random() * 58
    const moonlit = Math.abs(x - 205) < 9 + y * 0.5
    shimmer
      .fillStyle(moonlit ? 0xd3e3f4 : 0x5e869c, random() * 0.54)
      .fillRect(x, 110 + y, 2 + random() * 11, 0.5)
  }
  s.tweens.add({ targets: shimmer, x: -6, alpha: 0.56, duration: 1900, repeat: -1, yoyo: true })
}
export function seaTerrain(s: Phaser.Scene, x: number, w: number, h: number, weak = false) {
  const key = `sea-silt-${x}-${w}-${h}-${weak}`
  if (s.textures.exists(key)) return key
  const p = new Pixels(w * 2, h * 2),
    r = rng(x + 617),
    dry = x >= 2220
  p.rect(0, 0, p.w, p.h, dry ? '#413735' : '#1c1d21')
  for (let i = 0; i < p.w; i += 5) {
    const dip = Math.floor(r() * 3)
    p.rect(i, dip, 5, 2, dry ? '#b59361' : weak ? '#7a888a' : '#4f6d7a')
    p.rect(i, dip + 3, 5, 5, dry ? '#6e5945' : '#2e2f33')
  }
  for (let i = 0; i < (p.w * h) / 7; i++) {
    const u = r() * p.w,
      v = 9 + r() * p.h
    p.rect(u, v, 2 + r() * 10, 1, r() > 0.65 ? '#34353a' : '#171b22')
  }
  for (let i = 0; i < w / 12; i++) {
    const u = r() * p.w,
      v = 9 + r() * (weak ? 12 : 28)
    p.line(u, v, u + 5, v + 8, '#0e1720')
    p.line(u + 5, v + 8, u + 1, v + 15, '#0e1720')
    if (!dry) p.rect(u, 2, 5 + r() * 16, 1, '#698594')
  }
  return p.save(s, key)
}

/** Screen-space water columns, with independent cloud and seabed parallax. */
export class SeaArt {
  dawn: Phaser.GameObjects.Image
  walls: Phaser.GameObjects.Graphics
  clouds: Phaser.GameObjects.Graphics
  spray: Phaser.GameObjects.Graphics
  host: Phaser.GameObjects.Graphics
  constructor(public s: Phaser.Scene) {
    seaSky(s)
    this.dawn = seaSky(s, true).setAlpha(0)
    this.clouds = s.add.graphics().setScrollFactor(0).setDepth(-25)
    this.walls = s.add.graphics().setScrollFactor(0).setDepth(-20)
    this.host = s.add.graphics().setDepth(9)
    this.spray = s.add.graphics().setScrollFactor(0).setDepth(19)
    const rocks = s.add.graphics().setScrollFactor(0.55, 1).setDepth(-4)
    for (let x = 80; x < 2600; x += 123) {
      rocks.fillStyle(0x16232c).fillTriangle(x - 30, 153, x, 105 + (x % 27), x + 42, 153)
      rocks.lineStyle(2, 0x31424a).lineBetween(x, 117, x + 9, 150)
      rocks
        .lineStyle(2, 0x35434a)
        .strokeCircle(x + 52, 140, 8)
        .lineBetween(x + 52, 140, x + 52, 115)
    }
  }
  draw(t: number, x: number, chase: number, collapse = 0, dawn = 0) {
    dawn = Math.max(dawn, Phaser.Math.Clamp((x - 2000) / 420, 0, 1) * 0.32)
    this.dawn.setAlpha(dawn)
    const c = this.clouds.clear(),
      w = this.walls.clear(),
      g = this.spray.clear(),
      h = this.host.clear()
    for (let i = 0; i < 13; i++) {
      const u = ((i * 61 - x * 0.06 - t * 0.002 + 640) % 400) - 40
      c.fillStyle(0x101b29, 0.62 * (1 - dawn)).fillEllipse(
        u,
        15 + (i % 4) * 17,
        108,
        9 + (i % 3) * 5,
      )
    }
    // Diagonal moonlight is drawn translucently too, for the Canvas renderer.
    for (let i = 0; i < 3; i++)
      c.fillStyle(0xdce8f0, 0.035 * (1 - dawn)).fillTriangle(
        78 + i * 94,
        0,
        12 + i * 94,
        149,
        47 + i * 94,
        149,
      )
    const trench = Phaser.Math.Clamp((x - 1200) / 150, 0, 1) * (1 - dawn)
    c.fillStyle(0x08111f, trench * 0.16).fillRect(0, 0, 320, 180)
    const rise = Phaser.Math.Clamp(x / 350, 0.2, 1),
      drop = collapse * 185
    for (let side = 0; side < 2; side++) {
      for (let y = 0; y < 153; y += 2) {
        const width = (29 + (153 - y) * 0.2 + Math.sin(y * 0.055 + t / 640 + side) * 5) * rise
        const edge = side ? 320 - width : width
        w.fillStyle(y < 45 ? 0x0b2430 : 0x10333f).fillRect(side ? edge : 0, y + drop, width, 2)
        for (let j = 0; j < 5; j++) {
          const u = edge + (side ? 1 : -1) * (j * 7 + 3 * Math.sin(y / 17 + j + t / 840))
          w.fillStyle(j ? 0x164454 : 0x719da9, j ? 0.85 : 0.7).fillRect(u, y + drop, j ? 2 : 1, 2)
        }
      }
      for (let i = 0; i < 90; i++) {
        const y = (i * 23 + t * (0.06 + (i % 3) * 0.02)) % 147
        const u = side ? 317 - (i % 9) * 4 : (i % 9) * 4
        w.fillStyle(i % 4 ? 0x387181 : 0xcfdce3, 0.3).fillRect(u, y + drop, 1, 5 + (i % 7))
      }
    }
    for (let i = 0; i < (dawn > 0.9 ? 12 : 100); i++) {
      const u = (i * 71 + 640 - t * (0.04 + (i % 3) * 0.03)) % 320
      const v = (i * 43 + t * 0.08) % 180
      g.fillStyle(0xcfdce3, (0.12 + (i % 4) * 0.06) * (1 - dawn * 0.65)).fillRect(u, v, 3, 1)
    }
    if (collapse > 0 && collapse < 1) {
      for (let i = 0; i < 36; i++)
        g.fillStyle(0xcfdce3, 0.9 * (1 - collapse * 0.6)).fillEllipse(
          i * 10,
          145 - Math.sin(i + t / 120) * 12,
          35,
          12 + collapse * 37,
        )
    }
    if (collapse < 0.7)
      for (let i = 0; i < 5; i++) {
        const u = chase - 18 - i * 27,
          y = 140 + collapse * 70
        h.fillStyle(0x241e22)
          .fillRect(u - 18, y - 23, 18, 14)
          .fillRect(u - 7, y - 36, 4, 16)
        h.fillCircle(u - 5, y - 39, 3)
        h.lineStyle(1, 0x87603d).strokeCircle(u - 10, y - 5, 8)
        for (let k = 0; k < 6; k++) {
          const a = t / 100 + (k * Math.PI) / 3
          h.lineBetween(u - 10, y - 5, u - 10 + Math.cos(a) * 7, y - 5 + Math.sin(a) * 7)
        }
        h.fillStyle(0x292428)
          .fillEllipse(u + 10, y - 17, 21, 10)
          .fillRect(u + 17, y - 26, 5, 12)
        h.fillRect(u + 18, y - 28, 10, 5)
        for (let k = 0; k < 3; k++) h.fillRect(u + k * 7, y - 12, 2, 9 + Math.sin(t / 60 + k) * 4)
        h.lineStyle(1, 0x9a805d).lineBetween(u - 2, y - 28, u + 5, y - 54)
        h.fillStyle(0xcfa360).fillTriangle(u + 5, y - 58, u + 2, y - 52, u + 6, y - 52)
        h.lineStyle(1, 0x785236).lineBetween(u - 19, y - 21, u - 19, y - 46)
        h.fillStyle(0xd88335, 0.22).fillCircle(u - 19, y - 47, 9)
        h.fillStyle(0xffcf78).fillRect(u - 20, y - 49 + Math.sin(t / 50), 2, 5)
        for (let k = 0; k < 9; k++)
          h.fillStyle(0x85a7ac, 0.25).fillRect(u - k * 5, y - ((t / 20 + k * 7) % 16), 3, 1)
      }
  }
}
