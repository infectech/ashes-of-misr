import Phaser from 'phaser'
import { exile, madyan } from '../levels/levelData'
import { Pixels, rng, blend } from './Pixels'
import { image, radial, circle, jewel } from './Finish'
import { lanternTextures } from './Nile'
import { pyramid } from './TitleArt'
import { gold, ink } from '../config'

// The two sky paintings share the same cloud field, so only the light changes.
function sky(s: Phaser.Scene, night: boolean) {
  const p = new Pixels(640, 360),
    r = rng(338),
    [top, mid, base] = night ? madyan.dusk : exile.sky
  for (let y = 0; y < p.h; y++)
    p.rect(0, y, p.w, 1, y < 124 ? blend(top, mid, y / 124) : blend(mid, base, (y - 124) / 112))
  radial(p, 401, 122, 230, [
    [0, night ? '#b4795824' : '#ffb654ad'],
    [1, '#eb913600'],
  ])
  if (!night) {
    // Complete the sun on a separate layer so it sets before the stars emerge.
    const sun = new Pixels(640, 360)
    radial(sun, 401, 122, 93, [
      [0, '#fff1a5eb'],
      [0.48, '#ffca7255'],
      [1, '#fd953800'],
    ])
    for (let i = -36; i <= 36; i++) {
      const w = Math.round(Math.sqrt(36 ** 2 - i ** 2))
      sun.rect(401 - w, 122 + i, 2 * w + 1, 1, blend('#fff5cc', '#f9bc66', (i + 36) / 72))
    }
    sun.save(s, 'desert-sun')
  }
  for (let i = 0; i < 95; i++) {
    const x = r() * 710 - 65,
      y = r() * 220,
      w = 12 + r() * 120
    for (let j = 0; j < 14; j++) {
      const dx = r() * w
      p.rect(
        x + dx,
        y - dx * 0.06 + r() ** 2 * 10,
        2 + r() * w * 0.56,
        1 + r() * 3,
        night ? '#ad738009' : i % 4 ? '#ffd8940a' : '#3b221419',
      )
    }
  }
  if (night) {
    for (let i = 0; i < 420; i++) {
      const x = r() * 640,
        y = r() ** 1.5 * 205
      p.dot(x, y, blend('#484358', '#fff4d8', r() ** 2))
      if (i % 37 === 0) {
        p.rect(x - 2, y, 5, 1, '#f1dfbb88')
        p.rect(x, y - 2, 1, 5, '#fcf0c999')
        p.dot(x, y, '#fff6d9')
      }
    }
    radial(p, 202, 84, 59, [
      [0, '#ebd9c34d'],
      [1, '#9b8ede00'],
    ])
    for (let x = -17; x <= 17; x++)
      for (let y = -17; y <= 17; y++)
        if (Math.hypot(x, y) < 17 && Math.hypot(x - 5, y + 4) > 16) p.dot(202 + x, 84 + y, '#e4cead')
  }
  return p
}

function mesas() {
  const p = new Pixels(1240, 360),
    r = rng(499)
  pyramid(p, 85, 231, 125, '#51362a', '#261921')
  pyramid(p, 207, 231, 75, '#51362a', '#261921')
  for (let i = 0; i < 23; i++) {
    const x = 255 + i * 47,
      y = Math.floor(114 + r() * 88),
      w = 9 + Math.floor(r() * 37)
    for (let j = 0; j < w; j++) {
      const u = x + j,
        v = y + Math.floor(3 * Math.sin(j * 0.4) + r() * 5),
        h = 60 + r() * 48
      p.rect(u, v, 1, h, j < w * 0.65 ? '#3c2727' : '#69402d')
      p.rect(u, v + 7 + r() * 25, 1, 51 + r() * 37, '#44262866')
    }
    p.poly(
      [x - 58, y + 135, x - 8, y + 58, x, y + 9, x + w, y + 6, x + w + 10, y + 68, x + w + 58, y + 136],
      '#3b252b',
    )
  }
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < p.w; x++) {
      const y = 201 + i * 28 + Math.sin(x / 62 + i * 4) * 17 + Math.sin(x / 19) * 8 + r() * 3
      p.rect(x, y, 1, 180, ['#482831', '#301e2a', '#19131f'][i])
    }
  return p
}

// Stratified cliff pillars: facets erode inward under each projecting cap.
function arches() {
  const p = new Pixels(2220, 360),
    r = rng(821)
  function pillar(x: number, y: number, w: number) {
    const c = '#382024'
    for (let j = y; j < 360; j++) {
      const h = j - y,
        f = Math.floor(3 * Math.sin(h / 19) + 2 * Math.sin(h / 6) + r() * 2),
        dx = Math.floor(h * 0.075 + Math.max(0, h - 122) * 0.38) + (h < 13 ? 6 : 0),
        left = x - dx + f,
        right = x + w + dx + f,
        edge = left + Math.floor((right - left) * 0.62) + Math.round(Math.sin(h / 11) * 4)
      p.rect(left, j, right - left, 1, c)
      p.rect(edge, j, right - edge, 1, '#573022')
      p.rect(right - 4 - r() * 5, j, 6, 1, '#80462b')
      if (h % 29 < 4 || h === 13) p.rect(left, j, right - left, 1, '#2b19206e')
      if (h < 3) p.rect(left, j, right - left, 1, '#b36a38')
    }
    for (let j = 0; j < 150; j++) p.rect(x + r() * w, y + r() * 181, 1 + r() * 5, r() * 23, '#25182038')
  }
  for (const [x, y, w] of [
    [-14, 30, 61],
    [500, 85, 52],
    [772, 41, 84],
    [1315, 109, 55],
  ]) {
    for (let i = 0; i < w * 2; i++) {
      const f = i / w - 1,
        a = y + Math.round(f * f * 42 + r() * 3 + Math.sin(i / 9) * 4),
        b = y + Math.round(21 + 72 * (1 - Math.sqrt(1 - f * f)) + r() * 6)
      p.rect(x + i, a, 1, b - a, '#472625')
      p.rect(x + i, a, 1, 2, '#9e5731')
      p.rect(x + i, b - 7, 1, 10 + r() * 4, '#2f1c21')
    }
    pillar(x - 48, y - 13, 62)
    pillar(x + 2 * w - 12, y + 9, 40)
  }
  pillar(341, 140, 19)
  pillar(1557, 133, 36)
  return p
}

function mountain() {
  const p = new Pixels(700, 280),
    r = rng(121)
  for (let j = 0; j < 3; j++)
    for (let x = 0; x < 700; x++) {
      const d = x - 347,
        f = Math.abs(d) / 330,
        y = Math.floor(
          10 + j * 66 + f * (127 - j * 41) + Math.sin(x / 28 + j) * 9 + Math.sin(x / 8) * 4 + r() * 4,
        )
      p.rect(x, y, 1, 280, ['#1f1c2c', '#191827', '#12131f'][j])
      if (j === 0 && d > 0) p.rect(x, y, 1, Math.max(0, Math.sin(x / 13) * 9 + r() * 3), '#44303b')
    }
  return p
}

function scrub() {
  const p = new Pixels(3600, 100),
    r = rng(179)
  for (const [left, y, w, weak] of exile.floors) {
    if (weak) continue
    const base = 100 - (135 - y) * 2
    for (let i = 0; i < w / 15; i++) {
      const x = left * 2 + 12 + Math.floor(r() * (2 * w - 24))
      if (Math.abs(x - 2380) < 128 || Math.abs(x - 3384) < 54) continue
      const h = 5 + r() ** 2 * 22
      for (let j = 0; j < 19; j++) {
        const u = x + (r() - 0.55) * h * 1.9,
          v = base - r() * h
        p.line(x, base, u, v, j % 2 ? '#20191b' : '#3b2923')
        p.line(u, v, u + r() * 4 - 3, v - r() * 6, j % 4 ? '#241a1a' : '#977042')
      }
    }
  }
  for (const x of [7, 345, 825, 1020, 1851, 2076, 2500, 2776, 3028, 3465]) {
    for (const y of [75, 87])
      for (let j = 0; j < 91; j++) {
        const a = y + Math.sin(j / 23) * 3
        p.rect(x + j, a, 1, 4, '#20151a')
        p.dot(x + j, a, '#70442c')
      }
    for (let i = 0; i < 4; i++) {
      const a = x + 4 + 26 * i,
        y = 62 + r() * 13
      p.poly([a, 100, a - 2, y, a + 3, y - 2, a + 6, 100], '#20161a')
      p.line(a + 3, y, a + 5, 99, '#5e3826')
      p.rect(a - 2, 76, 8, 2, '#805032')
    }
  }
  return p
}

function datePalm() {
  const p = new Pixels(184, 232),
    r = rng(124)
  for (let i = 0; i < 145; i++) {
    const x = 83 + Math.sin(i / 58) * 11 + i / 9,
      w = 5 + Math.floor(i / 27)
    p.rect(x, 87 + i, w, 1, i % 8 === 1 ? '#182920' : '#10191b')
    p.rect(x, 87 + i, 1 + r() * 2, 1, i % 7 === 0 ? '#533a2a' : '#2e3228')
  }
  for (const d of [-1, 1])
    for (let k = 0; k < 9; k++) {
      const reach = 28 + r() * 55,
        slope = -98 + 15 * k,
        col = k % 3 ? '#101a1a' : '#182920'
      for (let i = 0; i < 65; i++) {
        const f = i / 65,
          u = 85 + d * f * reach,
          v = 87 + slope * f + 61 * f * f
        p.rect(u, v, 3, 3, col)
        const h = Math.sin(f * Math.PI) * (9 + r() * 16)
        if (i % 3) p.line(u, v, u + d * (4 + f * h * 0.45), v + h, col)
        if (i % 4 === 0) p.line(u, v, u + d * 4, v + h * 0.7, '#243329')
      }
    }
  return p
}
function shadeTree() {
  const p = new Pixels(288, 188),
    r = rng(13)
  p.poly(
    [
      117, 188, 137, 174, 143, 134, 132, 105, 100, 78, 125, 86, 151, 117, 164, 99, 170, 71, 180, 74,
      173, 105, 156, 137, 155, 171, 172, 188,
    ],
    ink,
  )
  p.line(140, 175, 145, 133, '#79402b')
  p.line(145, 133, 131, 104, '#79402b')
  for (let i = 0; i < 44; i++) {
    const x = 29 + Math.floor(r() * 226),
      y = Math.round(29 + (x - 138) ** 2 / 350 + r() * 41)
    p.poly([150, 126, x, y, x + 5, y, 151, 113], ink)
    p.line(x, y, x + 22, y - 13, ink)
    for (let j = 0; j < 16; j++) {
      const u = x + r() * 36 - 18,
        v = y + r() * 18 - 9
      p.disc(u, v, 4 + Math.floor(r() * 8), j % 3 ? '#0f1419' : '#151f20')
      p.line(u - 7, v - 6, u + 7, v - 6, '#24312a')
      for (let k = 0; k < 6; k++)
        p.rect(u + r() * 24 - 12, v + r() * 28 - 10, 1 + r() * 4, 1 + r() * 3, '#13191b')
    }
  }
  p.poly([46, 188, 50, 177, 67, 171, 88, 173, 94, 188], '#33262a')
  p.line(51, 177, 67, 171, '#bf7a4c')
  p.line(67, 171, 87, 173, '#71412e')
  return p
}

function well() {
  const p = new Pixels(156, 166)
  for (const x of [23, 122]) {
    p.rect(x, 12, 10, 112, '#21191c')
    p.rect(x, 12, 2, 111, '#875035')
    p.rect(x + 5, 14, 2, 90, '#452829')
    for (const y of [20, 24, 79, 82]) p.rect(x - 1, y, 12, 2, '#926238')
    for (let i = 0; i < 5; i++) p.line(x + i, 47, x + i + (x < 70 ? 27 : -27), 18, '#312023')
  }
  p.rect(12, 9, 132, 11, '#24191a')
  p.rect(12, 9, 132, 2, '#97603b')
  for (let i = 0; i < 11; i++) p.line(65 + i * 2, 7, 67 + i * 2, 21, i % 2 ? '#a6794d' : '#53372a')
  p.rect(77, 20, 2, 33, '#332321')
  circle(p, 78, 55, 4, gold)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++) {
      const x = 12 + j * 22 + (i % 2) * 8,
        y = 111 + i * 13
      p.rect(x, y, 22, 13, '#22191b')
      p.rect(x + 1, y, 20, 11, '#4a413b')
      p.rect(x + 2, y, 18, 1, '#9c8061')
      p.rect(x + 6, y + 8, 13, 2, '#392d2c')
    }
  p.rect(7, 105, 142, 8, '#332a28')
  p.rect(7, 105, 142, 2, '#b78c60')
  p.rect(42, 104, 72, 6, '#14131a')
  return p
}
function lid() {
  const p = new Pixels(72, 50),
    r = rng(11)
  p.poly([0, 46, 1, 19, 12, 4, 45, 0, 62, 6, 71, 20, 72, 46, 61, 50, 7, 50], '#211a1e')
  p.poly([2, 41, 3, 20, 13, 6, 46, 2, 61, 7, 68, 20, 64, 40, 40, 46, 12, 44], '#4a413b')
  p.poly([3, 20, 13, 6, 46, 2, 61, 7, 40, 9, 15, 12], '#956d4f')
  p.line(14, 6, 46, 1, '#e0b879')
  p.line(2, 23, 14, 6, '#cd9460')
  for (let i = 0; i < 155; i++)
    p.rect(7 + r() * 53, 12 + r() * 29, 1 + r() * 5, 1, r() < 0.5 ? '#2e242180' : '#a781614f')
  for (const k of [14, 11]) circle(p, 36, 26, k, '#302425')
  circle(p, 36, 25, 11, '#a98457')
  jewel(p, 36, 25, 7)
  return p
}
function gate() {
  const p = new Pixels(44, 158)
  for (let i = 0; i < 5; i++) {
    p.rect(i * 8 + 2, 4, 8, 154, ink)
    p.rect(i * 8 + 3, 6, 6, 149, '#3d2825')
    p.rect(i * 8 + 4, 7, 1, 144, '#59372a')
  }
  for (const y of [5, 25, 113, 147]) {
    p.rect(0, y, 44, 8, '#201a20')
    p.rect(0, y, 44, 1, '#ac7944')
    for (const x of [5, 22, 39]) p.disc(x, y + 3, 1, gold)
  }
  jewel(p, 22, 77, 13)
  jewel(p, 22, 77, 8)
  return p
}
export function canyonBackdrop(s: Phaser.Scene, approach = false) {
  lanternTextures(s)
  if (!s.textures.exists('madyan-noon')) {
    sky(s, false).save(s, 'madyan-noon')
    sky(s, true).save(s, 'madyan-dusk')
    mesas().save(s, 'mesas')
    arches().save(s, 'arches')
    mountain().save(s, 'tur')
    scrub().save(s, 'scrub')
    shadeTree().save(s, 'shade-tree')
    well().save(s, 'well')
    lid().save(s, 'lid')
    gate().save(s, 'well-gate')
    datePalm().save(s, 'date-palm')
  }
  image(s, 0, 0, 'madyan-noon').setOrigin(0).setScrollFactor(0).setDepth(-16)
  const sun = image(s, 0, 0, 'desert-sun').setOrigin(0).setScrollFactor(0).setDepth(-15)
  const dusk = image(s, 0, 0, 'madyan-dusk').setOrigin(0).setScrollFactor(0).setDepth(-15)
  image(s, 0, 0, 'mesas').setOrigin(0).setScrollFactor(0.2, 0).setDepth(-14).setAlpha(0.35)
  const cliffs = image(s, 0, 0, 'arches').setOrigin(0).setScrollFactor(0.51, 0).setDepth(-11)
  image(s, 421, 40, 'tur').setOrigin(0).setScrollFactor(0.3, 0.55).setDepth(-12)
  image(s, 0, 135, 'scrub').setOrigin(0, 1).setDepth(1)
  for (const [x, k] of [
    [1064, 0.32],
    [1095, 0.19],
    [1297, 0.5],
    [1337, 0.32],
    [1426, 0.24],
    [1500, 0.59],
    [1547, 0.35],
    [1768, 0.42],
    [1799, 0.59],
  ]) {
    const tree = image(s, x, 135, 'date-palm')
      .setOrigin(0.5, 1)
      .setScale(k)
      .setDepth(-1)
      .setFlipX(x % 2 === 0)
    s.tweens.add({
      targets: tree,
      angle: x % 2 ? 2 : -2,
      duration: 2200 + (x % 700),
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
    })
  }
  if (approach) return { sun, dusk: dusk.setAlpha(0), cliffs }
  image(s, 1740, 135, 'shade-tree').setOrigin(0.5, 1).setDepth(2)
  image(s, madyan.well.x, madyan.well.y - 52.5, 'well')
    .setOrigin(0.5, 0)
    .setDepth(5)
  return { sun, dusk, cliffs }
}
