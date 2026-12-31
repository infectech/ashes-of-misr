import Phaser from 'phaser'
import { Pixels, blend } from './Pixels'
import { ink, cream, bone } from '../config'
import type { Kind } from '../levels/levelData'
export const poses = [
  'idle',
  'breathe',
  'stride',
  'step',
  'jump',
  'fall',
  'dash',
  'guard',
  'cast',
  'coil',
  'thrust',
  'cut',
  'rise',
  'finish',
  'hurt',
  'dead',
  'crouch',
  'heave',
] as const
export type Pose = (typeof poses)[number]
export const actors = [
  'traveler',
  'raider',
  'spearman',
  'champion',
  'sorcerer',
  'hound',
  'shield',
  'archer',
  'executioner',
  'warden',
  'marshal',
] as const
export const FW = 160,
  FH = 96
function hound(pose: Pose) {
  const p = new Pixels(FW, FH),
    low = pose === 'coil',
    leap = pose === 'thrust',
    y = low ? 88 : leap ? 84 : pose === 'breathe' ? 80 : 79,
    snout = pose === 'hurt' ? -5 : leap ? 6 : 0,
    fur = '#592e22',
    light = '#bc7338'
  for (const d of [-1, 1]) {
    const x = 80 + d * 12
    for (const side of [-1, 1]) {
      const toe = x + (leap ? d * 13 : low ? -4 : 0) + side * (pose === 'stride' ? 8 : 3)
      p.poly(
        [x - 4, y, x + 4, y, toe + 1, 92, toe + 5, 94, toe + 5, 96, toe - 2, 96, toe - 3, 89],
        ink,
      )
      if (side === 1) p.line(x + 2, y + 4, toe, 92, fur)
    }
  }
  p.poly([69, y - 4, 55, y - 2, 46, y - 9, 52, y, 59, y + 4, 70, y + 3], ink)
  p.poly(
    [
      61,
      y + 3,
      66,
      y - 6,
      79,
      y - 5,
      87,
      y - 10,
      84,
      y - 6,
      94,
      y - 11,
      100,
      y - 3,
      95,
      y + 8,
      80,
      y + 3,
      68,
      y + 7,
    ],
    ink,
  )
  p.poly([63, y, 67, y - 5, 81, y - 3, 92, y - 8, 87, y, 77, y - 1, 72, y + 4], fur)
  p.line(66, y - 5, 79, y - 4, light)
  const x = 95 + snout
  p.poly(
    [
      x - 6,
      y,
      x - 5,
      y - 18,
      x + 2,
      y - 11,
      x + 7,
      y - 9,
      x + 10,
      y - 5,
      x + 17,
      y - 4,
      x + 13,
      y + 1,
      x + 4,
      y + 1,
      x + 10,
      y + 4,
      x + 3,
      y + 5,
      x - 4,
      y + 2,
    ],
    ink,
  )
  p.poly([x - 4, y - 15, x + 5, y - 8, x + 8, y - 5, x + 4, y - 6, x - 2, y - 4], light)
  p.line(x + 7, y - 5, x + 15, y - 4, fur)
  p.rect(x + 4, y - 5, 3, 2, '#ffac38')
  p.dot(x + 5, y - 5, cream)
  p.line(x + 10, y, x + 11, y + 2, bone)
  p.line(x - 7, y - 6, x - 3, y + 4, '#cf9341')
  return p
}
// Draw the right-facing silhouette in local coordinates, anchored at the soles.
function actor(kind: Kind | 'traveler', pose: Pose) {
  if (kind === 'hound') return hound(pose)
  const p = new Pixels(FW, FH),
    boss = kind === 'champion' || kind === 'warden' || kind === 'marshal',
    hero = kind === 'traveler',
    mage = kind === 'sorcerer',
    soldier = boss || kind === 'spearman' || kind === 'shield' || kind === 'executioner',
    run = pose === 'stride',
    low = pose === 'dash' || pose === 'crouch',
    attack = ['cut', 'rise', 'finish', 'thrust'].includes(pose),
    lean =
      pose === 'hurt'
        ? -5
        : pose === 'heave'
          ? 7
          : pose === 'crouch'
            ? 4
            : low
              ? 12
              : attack
                ? 6
                : 0
  const base = boss ? 72 : hero ? 48 : 52,
    k = base / 50,
    bob = pose === 'breathe' || pose === 'step' ? 1 : 0
  const X = (x: number, y: number) => Math.round(80 + k * x + (lean * y) / 50),
    Y = (y: number) => Math.round(95 - y * k * (low ? 0.59 : 1) + (bob * y) / 50)
  const poly = (c: string, ...a: number[]) =>
      p.poly(
        a.map((v, i) => (i % 2 ? Y(v) : X(v, a[i + 1]))),
        c,
      ),
    line = (c: string, x: number, y: number, u: number, v: number) =>
      p.line(X(x, y), Y(y), X(u, v), Y(v), c)
  const bright = '#ffe3a2',
    brass = '#c78a43',
    bronze = '#7f4830',
    steel = '#9b9fa9',
    dark = '#25202e',
    shadow = '#13111b',
    red = hero ? '#b32128' : mage ? '#703577' : boss ? '#8b2122' : '#21515a',
    silk = hero ? '#fb5532' : mage ? '#df7db7' : boss ? '#ea5631' : '#62abab',
    deep = blend(red, ink, 0.55)
  if (pose === 'dead') {
    poly(ink, -27, 0, -22, 6, 0, 7, 12, 11, 20, 8, 22, 1)
    poly(red, -20, 4, 4, 8, 13, 6, -5, 3)
    line(brass, 4, 7, 18, 7)
    return p
  }
  const step = run || attack ? 11 : pose === 'step' ? 2 : 6
  for (const d of [-1, 1]) {
    const a = d * step,
      b = (pose === 'jump' && d < 0) || (pose === 'step' && d > 0) ? 7 : 0
    poly(ink, -5, 23, 5, 23, a + 3, b + 5, a + 7, b + 2, a + 7, b, a - 3, b, a - 2, b + 10)
    poly(
      d < 0 ? dark : '#554047',
      d * 3,
      21,
      a + 2,
      b + 14,
      a + 1,
      b + 6,
      a - 2,
      b + 5,
      a - 2,
      b + 11,
    )
    line(bronze, a - 2, b + 5, a + 1, b + 6)
    line(brass, a - 2, b + 12, a + 2, b + 13)
    line(steel, a + 2, b + 4, a + 5, b + 2)
  }
  if (hero || boss || mage || kind === 'raider') {
    const wave = run ? 6 : bob * 3
    poly(
      deep,
      -3,
      41,
      -13,
      35,
      -19,
      27,
      -27,
      22 + wave,
      -22,
      21 + wave,
      -33,
      12 + wave,
      -22,
      15 + wave,
      -26,
      10 + wave,
      -15,
      13,
      -18,
      7,
      -5,
      12,
      2,
      30,
    )
    poly(
      red,
      -3,
      40,
      -12,
      35,
      -18,
      26,
      -26,
      23 + wave,
      -20,
      21 + wave,
      -28,
      15 + wave,
      -13,
      21,
      -17,
      15,
      -5,
      21,
    )
    poly(silk, -4, 40, -12, 36, -20, 27, -13, 31, -7, 32)
    line(silk, -21, 24 + wave, -15, 27)
    line(red, -27, 13 + wave, -35, 10 + wave)
    poly(
      deep,
      -4,
      39,
      -15,
      38,
      -25,
      43 - wave,
      -37,
      39 - wave,
      -29,
      40 - wave,
      -22,
      36 - wave,
      -15,
      35,
      -4,
      35,
    )
    line(silk, -8, 38, -21, 41 - wave)
    line(red, -21, 41 - wave, -34, 40 - wave)
  }
  poly(ink, -6, 39, 6, 38, 8, 31, 5, 24, 10, 16, 3, 14, 1, 17, -3, 13, -10, 15, -6, 25, -10, 34)
  poly(dark, -5, 37, 4, 37, 5, 28, -4, 26, -6, 30)
  poly(red, -4, 26, 4, 26, 7, 17, 2, 18, 0, 15, -7, 17)
  poly(deep, -2, 24, 2, 24, -2, 15, -5, 17)
  for (let i = 0; i < 4; i++) {
    const y = 36 - i * 3
    poly(soldier ? bronze : '#4d3e45', -5, y, 5, y + 1, 4, y - 1, 0, y - 3, -5, y - 1)
    line(soldier ? brass : steel, 0, y - 2, 5, y)
    line('#67483a', -5, y, 0, y - 2)
  }
  line(bronze, -5, 25, 6, 26)
  line(brass, -5, 24, 5, 25)
  line(bright, 2, 24, 4, 25)
  line(brass, 4, 23, 7, 17)
  if (mage) {
    poly(shadow, -5, 28, 5, 28, 12, 2, 5, 4, 1, 1, -12, 2)
    poly(deep, -4, 28, 2, 25, -3, 5, -10, 3)
    line(silk, -1, 23, -7, 4)
    line(brass, 3, 25, 9, 4)
  }
  // Visor and hood.
  poly(ink, -8, 39, -4, 48, 0, 51, 6, 49, 9, 43, 6, 43, 5, 38, 2, 36, -4, 37)
  poly(dark, -7, 40, -3, 48, 1, 50, 5, 48, 7, 44, 1, 45, -3, 40)
  poly('#584052', -4, 46, 0, 50, 5, 48, 2, 48)
  line(brass, -6, 44, -1, 50)
  line(bright, 0, 50, 5, 48)
  line(cream, 3, 42, 5, 42)
  line(bronze, 2, 40, 5, 39)
  if (soldier) {
    poly(bronze, -7, 43, -6, 49, 1, 52, 6, 49, 7, 44, 3, 46, 0, 43, -3, 36, -7, 35)
    poly(brass, -5, 48, 1, 52, 5, 49, 1, 49, -4, 44)
    line(bright, -4, 49, 2, 52)
    line(bright, -1, 44, 7, 45)
    line(brass, 6, 45, 6, 40)
    line(bright, -4, 41, -6, 36)
    for (let i = 0; i < 3; i++) line(dark, -6, 44 - i * 2, -2, 43 - i * 2)
    if (boss) {
      poly(brass, -6, 48, -10, 57, -4, 53, -2, 61, 2, 54, 7, 58, 5, 48)
      poly(bronze, -5, 48, -7, 54, -3, 51, -2, 57, 1, 51, 5, 54, 4, 49)
      line(bright, -2, 60, 1, 53)
      line(bright, -8, 56, -5, 50)
      line(bright, 6, 57, 4, 51)
    } else {
      poly(red, -1, 51, -6, 55, -13, 52, -17, 44, -12, 48, -6, 50)
      line(silk, -2, 52, -10, 53)
    }
  }
  poly(red, -10, 39, -4, 41, 2, 38, 6, 39, 2, 34, -3, 35)
  line(silk, -7, 40, 2, 37)
  line(brass, 2, 37, 5, 39)
  for (const d of [-1, 1]) {
    const a = d * 7
    poly(ink, a - 4, 34, a - 3, 38, a + 2, 37, a + 5, 31, a + 2, 27, a - 3, 28)
    poly(soldier ? bronze : dark, a - 4, 34, a - 2, 37, a + 2, 36, a + 4, 32, a, 31)
    line(soldier ? bright : steel, a - 3, 36, a + 2, 36)
    line(brass, a - 4, 33, a + 2, 31)
    line(bronze, a - 2, 30, a + 2, 29)
  }
  const h = attack ? 13 : pose === 'coil' ? 2 : 9,
    v = attack ? 29 : 25
  poly(dark, 5, 32, 9, 33, h + 2, v, h - 1, v - 2, 5, 26)
  line(brass, 9, 32, h + 1, v + 1)
  line(bright, h - 2, v, h + 2, v + 1)
  if (mage || pose === 'cast') {
    line(bronze, 11, 2, 14, 47)
    line(bright, 12, 2, 15, 47)
    p.disc(X(14, 47), Y(47), 5, bronze)
    p.disc(X(14, 47), Y(47), 4, ink)
    p.disc(X(14, 47), Y(47), 2, mage ? silk : bright)
    line(bright, 14, 53, 14, 51)
  } else if (kind === 'archer') {
    const pull = pose === 'coil' ? 1 : 13
    for (const d of [-1, 1]) {
      line(brass, 21, 26, 18, 26 + 14 * d)
      line(bright, 18, 26 + 14 * d, 11, 26 + 21 * d)
      line(steel, 11, 26 + 21 * d, pull, 26)
    }
    line(bright, pull, 26, 31, 26)
    poly(steel, 28, 29, 36, 26, 28, 23)
    line(bronze, -13, 18, -17, 46)
    line(brass, -10, 18, -14, 49)
  } else if (kind === 'shield' || kind === 'marshal') {
    const a = attack ? 23 : 14
    poly(ink, a - 9, 35, a, 40, a + 10, 36, a + 9, 12, a, 5, a - 9, 12)
    poly(bronze, a - 7, 34, a, 38, a + 8, 34, a + 7, 14, a, 8, a - 7, 14)
    line(bright, a - 7, 34, a, 38)
    line(brass, a, 38, a, 9)
    p.disc(X(a, 23), Y(23), 5, brass)
    p.disc(X(a, 23), Y(23), 3, dark)
    line(steel, a + 6, 25, a + 25, attack ? 25 : 40)
  } else if (kind === 'executioner') {
    const a = pose === 'coil' ? 1 : attack ? 44 : 24,
      b = pose === 'coil' ? 68 : attack ? 15 : 49
    line(brass, 4, 23, a, b)
    line(bronze, 5, 23, a + 1, b)
    poly(steel, a - 5, b + 6, a + 9, b + 9, a + 12, b, a + 9, b - 9, a - 5, b - 5)
    line(cream, a + 9, b + 9, a + 12, b)
    line(cream, a + 12, b, a + 9, b - 9)
  } else if (kind === 'raider' || kind === 'warden') {
    if (pose === 'coil') {
      poly(bronze, 3, 25, 10, 42, 14, 59, 16, 51, 14, 40, 6, 24)
      line(bright, 5, 25, 14, 44)
      line(bright, 14, 44, 14, 59)
      line(brass, 1, 32, 11, 28)
    } else {
      const tip = attack ? 54 : 34,
        y = attack ? 19 : 30
      poly(
        brass,
        h,
        v,
        h + 4,
        v + 2,
        tip - 10,
        y,
        tip - 3,
        y + 4,
        tip,
        y + 11,
        tip - 1,
        y + 1,
        tip - 9,
        y - 5,
        h + 4,
        v - 2,
      )
      line(bright, h + 4, v - 2, tip - 9, y - 5)
      line(bright, tip - 9, y - 5, tip - 1, y + 1)
      line(cream, tip - 1, y + 1, tip, y + 11)
      line(bright, h + 4, v + 5, h + 3, v - 5)
    }
  } else if (soldier) {
    const l = attack ? (boss ? 51 : 60) : boss ? 42 : 47,
      y = attack ? 28 : pose === 'coil' ? 40 : 34
    line(bronze, -19, 20, l - 7, y - 1)
    line(bright, -19, 21, l - 7, y)
    poly(steel, l - 13, y + 3, l, y + 1, l - 10, y - 3, l - 13, y - 2, l - 10, y)
    line(cream, l - 12, y + 2, l, y + 1)
    line(brass, l - 15, y + 2, l - 15, y - 3)
    line(bronze, l - 16, y + 2, l - 16, y - 3)
  } else if (pose === 'crouch') {
    line(bronze, 7, 26, 13, 23)
    line(brass, 7, 27, 12, 24)
  } else if (pose === 'heave') {
    for (const y of [24, 34]) {
      poly(dark, 4, 34, 9, 36, 16, y + 2, 16, y - 2, 5, 29)
      line(brass, 8, 35, 15, y + 2)
      line(bright, 15, y - 2, 15, y + 2)
    }
  } else if (pose === 'guard') {
    line(steel, 10, 21, 8, 51)
    line(cream, 11, 21, 9, 51)
    line(brass, 5, 27, 15, 27)
  } else {
    const u = attack ? 47 : 33,
      w = pose === 'rise' ? 49 : attack ? 28 : 33
    poly(steel, h, v, h + 3, v + 3, u - 6, w, u, w + 5, u - 3, w - 1, u - 9, w - 3)
    line(cream, h + 3, v + 3, u - 6, w)
    line(cream, u - 6, w, u, w + 5)
    line(brass, h + 1, v + 5, h + 4, v - 3)
    line(bright, h, v + 5, h + 2, v + 5)
  } // Pick up a warm edge light from the western sky.
  const mask = p.c.getImageData(0, 0, FW, FH).data
  for (let y = 0; y < FH; y++)
    for (let x = 1; x < FW; x++) {
      const i = (y * FW + x) * 4
      if (mask[i + 3] && !mask[i - 1] && !mask[i + 3 - FW * 4] && y < 88)
        p.dot(x, y, hero ? '#ffac59' : '#d59449')
    }
  return p
}
export function makeActors(s: Phaser.Scene) {
  for (const kind of actors)
    for (const [i, pose] of poses.entries()) {
      const key = kind + '-' + pose
      const sheet = 'sheet-' + kind
      let p: Pixels
      if (s.textures.exists(sheet) && s.textures.get(sheet).has(String(i))) {
        const f = s.textures.getFrame(sheet, i)
        p = new Pixels(FW, FH)
        p.c.drawImage(f.source.image as HTMLImageElement, f.cutX, f.cutY, FW, FH, 0, 0, FW, FH)
      } else p = actor(kind, pose)
      p.save(s, key)
      if (kind === 'traveler' && ['idle', 'breathe', 'crouch'].includes(pose)) {
        const shade = new Pixels(FW, FH)
        shade.paint(p, 0, 0)
        shade.c.globalCompositeOperation = 'source-in'
        shade.rect(0, 0, FW, FH, '#090f19')
        shade.save(s, key + '-hidden')
      }
      if (kind !== 'traveler') {
        const flash = new Pixels(FW, FH)
        flash.paint(p, 0, 0)
        flash.c.globalCompositeOperation = 'source-in'
        flash.rect(0, 0, FW, FH, bone)
        flash.save(s, key + '-flash')
      }
    }
}
