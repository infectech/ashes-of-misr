import Phaser from 'phaser'
import { Pixels, blend, rng } from './Pixels'
import { image, radial, wings } from './Finish'
import { palm, needle } from './TitleArt'
import { ink, gold, cream } from '../config'
import { river, nile } from '../levels/levelData'
export const ground = (x: number) => river.floors.find(([a, , w]) => x >= a && x < a + w)?.[1] ?? 149
function pylon(p: Pixels, x: number, y: number, h: number, c: string, rim: string) {
  for (const d of [-1, 1]) {
    const a = x + d * Math.round(h * 0.15),
      b = x + d * Math.round(h * 0.58)
    p.poly([a, y, a, y - h, b, y - h, b + d * 17, y], c)
    p.rect(Math.min(a, b) - 4, y - h - 3, Math.abs(b - a) + 8, 5, c)
    p.rect(Math.min(a, b) - 4, y - h - 3, Math.abs(b - a) + 8, 1, rim)
    p.rect(a, y - h, 1, h, rim)
    for (let i = 1; i <= 3; i++) {
      const u = a + d * Math.round(i * h * 0.105)
      p.rect(u, y - h + 10, 2, h - 10, rim)
      p.rect(u, y - h - 10, 1, 14, c)
      p.poly([u, y - h - 10, u + 9, y - h - 8, u, y - h - 6], c)
    }
  }
  p.rect(x - h * 0.19, y - h * 0.78, h * 0.38, 10, c)
  p.rect(x - h * 0.19, y - h * 0.78, h * 0.38, 1, rim)
}
function dawn() {
  const p = new Pixels(640, 360),
    r = rng(74),
    [a, b, c, d] = river.sky
  for (let y = 0; y < 360; y++)
    p.rect(
      0,
      y,
      640,
      1,
      y < 95
        ? blend(a, b, y / 95)
        : y < 160
          ? blend(b, c, (y - 95) / 65)
          : y < 206
            ? blend(c, d, (y - 160) / 46)
            : blend('#374448', '#0d1e26', (y - 206) / 57),
    )
  radial(p, 388, 179, 188, [
    [0, '#ffcc8099'],
    [0.45, '#ed9f452e'],
    [1, '#ce732000'],
  ])
  p.disc(388, 183, 26, '#f4ce8b')
  for (let i = 0; i < 480; i++) {
    const x = r() * 640,
      y = r() * 203
    p.c.globalAlpha = 0.06 + r() * 0.12
    p.rect(x, y, r() * 98, 1 + r() * 2, y < 134 ? a : d)
    if (i % 4 === 0) p.dot(x, y, cream)
  }
  p.c.globalAlpha = 1
  for (let i = 0; i < 8; i++) {
    const x = 285 + r() * 174,
      y = 104 + r() * 40
    p.line(x - 4, y - 2, x, y + 1, b)
    p.line(x, y + 1, x + 4, y - 1, b)
  }
  for (let i = 0; i < 550; i++) {
    const x = r() * 640,
      y = 207 + r() * 109
    p.c.globalAlpha = 0.1 + r() * 0.34
    p.rect(x, y, 2 + r() * 25, 1, Math.abs(x - 385) < r() * 60 ? '#d5a35b' : '#52737a')
  }
  p.c.globalAlpha = 1
  return p
}
function horizon() {
  const p = new Pixels(1240, 243),
    r = rng(8)
  p.c.globalAlpha = 0.35
  for (let i = 0; i < 4; i++) {
    const x = 124 + 312 * i
    pylon(p, x, 209, 96 + Math.floor(r() * 59), '#0a101c', '#967145')
    needle(p, x + 106, 211, 148, 8, '#0a111c', '#374453')
    needle(p, x + 137, 213, 128, 7, '#0a111c', '#35414b')
  }
  for (let i = 0; i < 200; i++) {
    const x = r() * 1240,
      y = 188 + r() * 18
    p.rect(x, y, 8 + r() * 18, 208 - y, '#192432')
    if (i % 4 === 0) p.rect(x, y + 3, 2, 2, '#ffc477')
  }
  for (let i = 0; i < 24; i++)
    palm(p, Math.round(r() * 1240), 210, 23 + Math.floor(r() * 33), '#18232b')
  return p
}
function bank() {
  const p = new Pixels(1990, 248),
    r = rng(18)
  for (let i = 0; i < 15; i++) {
    const x = i * 151 - 33
    for (let j = 0; j < 9; j++) {
      const h = 14 + r() * 16
      p.rect(x + r() * 92, 225 - h * 0.3, 4 + r() * 25, h * 0.5, '#16252b')
    }
    for (let j = 0; j < 4; j++)
      palm(p, Math.round(x + r() * 72), 224, 32 + Math.floor(r() * 56), '#18262d')
  }
  for (let i = 0; i < 300; i++) p.rect(r() * 1990, 223 + r() * 13, 3 + r() * 24, 1, '#3b5051')
  return p
}
function papyrus(front: boolean, f: number) {
  const p = new Pixels(120, 93),
    r = rng(front ? 910 : 499)
  for (let i = 0; i < (front ? 23 : 67); i++) {
    const x = 13 + Math.floor(r() * 94),
      h = Math.floor((front ? 15 : 46) + r() * 36),
      top = 92 - h,
      u = x + Math.floor(Math.sin((f * Math.PI) / 6 + i * 0.4) * h * 0.052 + r() * 15 - 8),
      c = front ? '#10201d' : i % 3 ? '#162922' : '#234034'
    p.line(x, 92, u, top, c)
    p.line(x + 1, 92, u + 1, top, i % 4 ? c : '#47543b')
    for (const d of [-1, 1]) {
      const y = top + h * 0.56
      p.poly([x, 92, u + d * 3, y, u + d * 13, y - 13, u + d * 5, y + 6], c)
      if (!front && i % 3 === 0)
        for (let k = 0; k < 6; k++) {
          const dx = d * (k * 2 + 2)
          p.line(u, top, u + dx, top - 7 + k, c)
          p.line(u + dx, top - 7 + k, u + dx + d * 2, top - 1 + k, i % 2 ? c : '#44583a')
        }
    }
    if (i % 4 === 0) {
      p.rect(u - 1, top - 6, 3, 10, '#624932')
      p.rect(u, top - 6, 1, 6, '#b18b4b')
    }
  }
  return p
}
function skiff() {
  const p = new Pixels(208, 134),
    wood = '#251a1e',
    edge = '#a56735'
  p.poly(
    [0, 80, 17, 98, 39, 105, 171, 105, 194, 96, 207, 82, 201, 106, 179, 124, 39, 124, 10, 108],
    ink,
  )
  for (let i = 0; i < 4; i++) {
    p.rect(30 + i * 4, 107 + i * 4, 147 - i * 6, 2, wood)
    for (let j = 0; j < 8; j++) p.rect(38 + j * 17, 107 + i * 4, 2, 2, edge)
  }
  for (const d of [-1, 1]) {
    const x = d === 1 ? 207 : 0
    p.line(x, 81, x - 17 * d, 99, edge)
    p.line(x - 17 * d, 99, x - 42 * d, 105, edge)
    p.line(x - 7 * d, 96, x - 29 * d, 115, wood)
    p.disc(x - 3 * d, 81, 3, edge)
    p.rect(x - 10 * d, 123, 8, 1, edge)
  }
  p.rect(34, 103, 145, 2, edge)
  p.rect(56, 44, 4, 60, wood)
  p.line(57, 47, 16, 98, wood)
  p.line(57, 47, 125, 103, wood)
  p.poly([51, 51, 23, 83, 51, 87], '#362730')
  p.line(51, 51, 23, 83, '#915039')
  p.rect(44, 84, 50, 18, wood)
  p.rect(42, 83, 54, 3, ink)
  p.rect(39, 82, 60, 1, edge)
  for (let i = 0; i < 4; i++) p.rect(47 + 12 * i, 87, 6, 11, ink)
  // A seated bronze sentry and a high lamp standard.
  p.rect(118, 19, 3, 85, wood)
  p.rect(118, 20, 1, 84, edge)
  p.poly([112, 18, 126, 18, 123, 25, 115, 25], edge)
  p.poly([129, 104, 135, 80, 131, 68, 136, 60, 145, 61, 152, 74, 149, 91, 157, 104], ink)
  p.disc(139, 57, 7, ink)
  p.rect(132, 54, 15, 3, edge)
  p.line(134, 53, 139, 46, gold)
  p.line(139, 46, 146, 53, edge)
  p.rect(132, 59, 3, 1, gold)
  p.line(134, 69, 119, 72, edge)
  p.line(134, 71, 119, 74, wood)
  p.rect(146, 60, 3, 24, edge)
  for (let j = 0; j < 4; j++) p.line(135, 66 + j * 4, 144, 69 + j * 4, j % 2 ? wood : edge)
  p.line(155, 98, 163, 40, edge)
  p.poly([159, 43, 164, 31, 166, 44], '#b19465')
  return p
}
function chest() {
  const p = new Pixels(54, 37)
  p.poly([2, 12, 8, 5, 18, 2, 36, 2, 47, 6, 52, 12, 48, 34, 6, 34], '#331c14')
  for (let y = 6; y < 32; y += 3)
    for (let x = 7 + (y % 2) * 2; x < 46; x += 5) p.rect(x, y, 4, 2, y % 2 ? '#b07638' : '#86502a')
  for (const x of [11, 40]) {
    p.rect(x, 4, 4, 30, '#3e241c')
    p.rect(x, 5, 1, 28, gold)
  }
  p.rect(3, 13, 48, 4, ink)
  p.rect(3, 13, 48, 1, '#ffda85')
  p.rect(23, 13, 7, 10, gold)
  p.rect(25, 16, 3, 4, ink)
  return p
}
function lantern(lit: boolean) {
  const p = new Pixels(36, 60)
  for (let j = 0; j < 3; j++) {
    p.rect(4 + j * 3, 54 - j * 5, 28 - j * 6, 6, '#30262a')
    p.rect(4 + j * 3, 54 - j * 5, 28 - j * 6, 1, '#8d7456')
  }
  p.rect(12, 28, 12, 16, '#261d22')
  p.rect(14, 29, 2, 15, '#6a4933')
  p.rect(9, 13, 18, 17, '#382822')
  p.rect(11, 14, 14, 14, lit ? '#ffc15a' : '#172028')
  p.rect(14, 14, 8, 13, lit ? '#fff2bd' : '#282831')
  p.rect(8, 11, 20, 2, gold)
  p.poly([6, 11, 18, 2, 30, 11], '#5e402d')
  p.rect(17, 0, 2, 5, gold)
  return p
}
export function lanternTextures(s: Phaser.Scene) {
  if (s.textures.exists('lamp-halo')) return
  lantern(true).save(s, 'lit')
  lantern(false).save(s, 'unlit')
  const light = new Pixels(134, 134)
  radial(light, 67, 67, 67, [
    [0, '#ffdf8cfa'],
    [0.16, '#fda53691'],
    [0.55, '#e8892125'],
    [1, '#d7641200'],
  ])
  light.save(s, 'lamp-halo')
}
function arch() {
  const p = new Pixels(230, 302),
    r = rng(54)
  for (const d of [-1, 1]) {
    const x = d < 0 ? 8 : 189
    p.rect(x, 92, 33, 209, '#141721')
    for (let j = 0; j < 13; j++) {
      p.rect(x + 2, 94 + j * 16, 28, 14, '#26242a')
      p.rect(x + 3, 94 + j * 16, 2, 14, '#493632')
      p.rect(x + r() * 29, 99 + j * 16, 6, 1, '#151c24')
    }
    p.rect(x - 6, 85, 45, 11, ink)
    p.rect(x - 6, 85, 45, 2, '#79523c')
  }
  for (let i = 0; i < 23; i++) {
    const pt = (a: number, r: number) => [
      Math.round(115 - Math.cos(a) * r),
      Math.round(95 - Math.sin(a) * r),
    ]
    const a = (i * Math.PI) / 23,
      b = a + 0.128
    p.poly([...pt(a, 74), ...pt(a, 106), ...pt(b, 106), ...pt(b, 74)], i % 3 ? '#25242a' : '#1e1b20')
    const [x, y] = pt(a, 75),
      [u, v] = pt(b, 75)
    p.line(x, y, u, v, '#916540')
  }
  return p
}
function palace() {
  const p = new Pixels(522, 310)
  pylon(p, 280, 278, 229, '#1b1a21', '#89633d')
  radial(p, 280, 178, 110, [
    [0, '#ffe897fa'],
    [0.45, '#fbb54aaa'],
    [1, '#c7751500'],
  ])
  for (const x of [168, 226, 328, 386]) {
    p.rect(x, 79, 30, 200, '#392627')
    for (let j = 0; j < 30; j++)
      p.rect(
        x + j,
        79,
        1,
        194,
        blend('#432924', '#ffc35f', 0.13 + 0.73 * Math.pow(j / 29, 4) + 0.09 * Math.sin(j)),
      )
    for (const y of [72, 81, 98, 211, 226]) {
      p.rect(x - 5, y, 40, 7, '#402523')
      p.rect(x - 5, y, 40, 1, '#efa849')
    }
    for (let j = 0; j < 8; j++) {
      p.rect(x + 14, 107 + j * 11, 1, 7, '#edab53')
      p.line(x + 10, 109 + j * 11, x + 17, 112 + j * 11, gold)
    }
  }
  p.rect(152, 48, 278, 28, ink)
  p.rect(148, 47, 286, 2, gold)
  p.rect(151, 73, 280, 2, '#ad773b')
  wings(p, 290, 59, 83)
  return p
}
export function nileBackdrop(s: Phaser.Scene, approach = false) {
  if (!s.textures.exists('nile-sky')) {
    dawn().save(s, 'nile-sky')
    horizon().save(s, 'nile-city')
    bank().save(s, 'nile-bank')
    skiff().save(s, 'barge')
    palace().save(s, 'palace')
    arch().save(s, 'arcade')
    chest().save(s, 'woven')
    lanternTextures(s)
    for (let i = 0; i < 12; i++) {
      papyrus(false, i).save(s, 'reed' + i)
      papyrus(true, i).save(s, 'leaf' + i)
    }
    const fog = new Pixels(1120, 100),
      r = rng(612)
    for (let i = 0; i < 86; i++)
      radial(fog, r() * 1120, 35 + r() * 53, 20 + r() * 64, [
        [0, '#a7c1c488'],
        [1, '#abc8c800'],
      ])
    fog.save(s, 'mist')
  }
  for (const [name, ratio, depth] of [
    ['nile-sky', 0, -12],
    ['nile-city', 0.18, -11],
    ['nile-bank', 0.49, -10],
  ] as const)
    image(s, 0, 0, name).setOrigin(0).setScrollFactor(ratio, 0).setDepth(depth)
  for (let i = 0; i < 5; i++) {
    const a = image(s, 60 + i * 125, 102 + (i % 2) * 7, 'barge')
      .setAlpha(0.54)
      .setScale(0.165)
      .setDepth(-9)
      .setScrollFactor(0.24, 0)
    s.tweens.add({ targets: a, x: a.x + 60, duration: 34000, yoyo: true, repeat: -1 })
  }
  const fog = image(s, 98, 93, 'mist')
    .setOrigin(0.5)
    .setScrollFactor(0)
    .setDepth(-8)
    .setAlpha(0.25)
    .setScale(0.85, 0.42)
  s.tweens.add({ targets: fog, x: 160, y: 97, duration: 27000, yoyo: true, repeat: -1 })
  if (approach) return
  for (const [x, y] of nile.watches)
    image(s, x - 12, y - 45, 'arcade')
      .setOrigin(0.1, 0)
      .setDepth(-3)
  image(s, 1540, 2, 'palace').setOrigin(0.55, 0).setDepth(-2)
  for (const x of nile.cover) {
    const y = ground(x)
    const p = new Pixels(38, 87),
      r = rng(x)
    for (let j = 0; j < 6; j++) {
      const w = 31 - (j % 2) * 3
      p.rect(3, 11 + j * 13, w, 12, '#1e1b20')
      p.rect(3, 11 + j * 13, w, 1, '#5e5a56')
      p.rect(4, 12 + j * 13, 2, 10, '#41403a')
      for (let k = 0; k < 7; k++) p.rect(3 + r() * 25, 13 + j * 13 + r() * 8, 4, 1, '#363137')
    }
    p.rect(0, 5, 38, 8, ink)
    p.rect(1, 4, 36, 2, '#706451')
    image(s, x, y, p.save(s, 'ruin' + x))
      .setOrigin(0.5, 1)
      .setDepth(2)
  }
  for (const x of nile.reeds) {
    const y = ground(x)
    const a = image(s, x, y, 'reed0').setOrigin(0.5, 1).setDepth(3),
      b = image(s, x, y, 'leaf0').setOrigin(0.5, 1).setDepth(13).setAlpha(0.81)
    s.time.addEvent({
      delay: 163,
      loop: true,
      callback: () => {
        const i = Math.floor(s.time.now / 163 + x) % 12
        a.setTexture('reed' + i)
        b.setTexture('leaf' + i)
      },
    })
  }
  image(s, nile.chest.x, ground(nile.chest.x), 'woven').setOrigin(0.5, 1).setDepth(8)
}
