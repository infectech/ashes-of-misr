import Phaser from 'phaser'
import { ink, gold, W, H } from '../config'
import { Pixels, rng, blend } from './Pixels'
import { palm, needle, pyramid } from './TitleArt'
import { image, radial, circle } from './Finish'
import { levels } from '../levels/levelData'
const shade = '#18131d',
  umber = '#2b1f24'
// Layered value noise for clouds and atmospheric dust. No per-frame pixel reads.
function noise(seed: number) {
  const random = rng(seed),
    field = Float32Array.from({ length: 65536 }, () => random())
  return (x: number, y: number) => {
    const a = Math.floor(x),
      b = Math.floor(y),
      u = x - a,
      v = y - b,
      i = (a + b * 256) & 65535
    return (
      (field[i] * (1 - u) + field[(i + 1) & 65535] * u) * (1 - v) +
      (field[(i + 256) & 65535] * (1 - u) + field[(i + 257) & 65535] * u) * v
    )
  }
}
export function sky(id: number, title = false) {
  const p = new Pixels(W, H),
    r = rng(111),
    n = noise(43),
    court = id === 3,
    cx = title ? 468 : 204,
    cy = title ? 124 : 146,
    radius = title ? 61 : 39
  const [top, mid, base] = court
    ? ['#100d18', '#612733', '#da6b3b']
    : levels[id].sky.map((c, i) => blend(c, ink, i === 2 ? 0.21 : 0.38))
  const palette = Array.from({ length: 128 }, (_, i) =>
    i < 64 ? blend(top, mid, i / 64) : blend(mid, base, (i - 64) / 63),
  )
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const haze =
        n(x / 95, y / 37) * 0.52 +
        n(x / 51, y / 12) * 0.24 +
        n(x / 17, y / 6) * 0.16 +
        n(x / 6, y / 3) * 0.08
      const light = Math.max(0, 1 - Math.hypot((x - cx) * 0.64, y - cy) / 215)
      const v = 5 + y * 0.36 + light * 38 + (haze - 0.52) * 57 + r() * 3
      p.dot(x, y, palette[Phaser.Math.Clamp(Math.floor(v), 0, 127)])
    }
  for (let i = 0; i < 250; i++) {
    const x = r() * W,
      y = r() * 166
    p.dot(x, y, blend(top, '#ffbc74', 0.15 + r() * 0.5))
  }
  if (id !== 2) {
    radial(p, cx, cy, radius * 3.1, [
      [0, '#ff9938bc'],
      [0.4, '#fa552758'],
      [1, '#e8541800'],
    ])
    p.disc(cx, cy, radius, court ? '#ffad54' : '#ffe0a7')
    for (let y = -radius; y <= radius; y++) {
      const k = Math.floor(Math.sqrt(radius ** 2 - y * y))
      p.rect(
        cx - k,
        cy + y,
        k * 2 + 1,
        1,
        blend(
          court ? '#ffdc89' : '#fff2d0',
          court ? '#ec552d' : '#f8b354',
          (y + radius) / (radius * 2),
        ),
      )
    }
    if (title) {
      p.disc(cx - 2, cy - 4, radius - 4, '#361723')
      p.disc(cx - 3, cy - 5, radius - 6, '#22131f')
      circle(p, cx, cy, radius + 7, '#d7783d')
      for (let i = 0; i < 96; i++) {
        const a = (i * Math.PI) / 48,
          d = radius + 9,
          l = i % 8 ? 3 : 9
        p.line(
          cx + Math.cos(a) * d,
          cy + Math.sin(a) * d,
          cx + Math.cos(a) * (d + l),
          cy + Math.sin(a) * (d + l),
          '#bc5b31',
        )
      }
    }
    for (let i = 0; i < 22; i++) {
      const x = cx - radius * 1.55 + r() * radius * 2.4,
        y = cy - radius * 0.32 + r() * radius * 1.36
      p.c.globalAlpha = 0.15 + r() * 0.26
      p.rect(x, y, 10 + r() * 50, 1 + r() * 2, mid)
    }
    p.c.globalAlpha = 1
  }
  return p
}
export function skyline(p: Pixels, id: number) {
  const r = rng(870)
  const court = id === 3
  const [mid, back, face, black] = court
    ? ['#853536', '#642735', '#532131', '#2c1926']
    : ['#525362', '#403346', '#372e42', '#242032']
  for (let i = 0; i < 3; i++)
    for (let x = 0; x < p.w; x++) {
      const y = Math.round(
        181 +
          i * 26 +
          Math.sin(x * 0.027 + i * 7) * 13 +
          Math.cos(x * 0.082) * 4 +
          Math.sin(x * 0.12) * 2 +
          r() * 3,
      )
      p.rect(x, y, 1, 360 - y, [mid, back, face][i])
    }
  if (!court && id !== 0) return
  for (let i = 0; i < 6; i++) {
    const x = 135 + i * 238
    const h = 75 + Math.floor(r() * 47)
    pyramid(p, x, 237, h, face, black)
    p.line(x, 237 - h, x + 100, 237 - h + 96, blend(face, mid, 0.25))
  }
  for (let i = 0; i < 150; i++) {
    const x = Math.floor(r() * p.w),
      y = 205 + Math.floor(r() * 41),
      w = 10 + r() * 33
    p.rect(x, y, w, 51, black)
    p.rect(x - 2, y, w + 4, 2, blend(black, face, 0.5))
    for (let j = 0; j < 4; j++) if (r() < 0.32) p.rect(x + j * 6, y + 6, 1, 3, '#a84b2c')
  }
  for (let i = 0; i < 12; i++) {
    const x = Math.floor(r() * p.w),
      h = 65 + Math.floor(r() * 100)
    if (Math.abs(x - 204) < 48) continue
    needle(p, x, 249, h, 7, black, face)
    p.line(x, 249 - h, x + 6, 256 - h, '#ac5234')
    p.rect(x - 10, 236, 20, 14, black)
  }
  for (let i = 0; i < 26; i++) palm(p, Math.floor(r() * p.w), 262, 22 + Math.floor(r() * 33), black)
}
function relief(p: Pixels, x: number, y: number, i: number, c: string) {
  switch (i % 4) {
    case 0:
      p.line(x - 5, y, x - 1, y - 3, c)
      p.line(x - 1, y - 3, x + 6, y, c)
      p.line(x - 5, y, x + 2, y + 2, c)
      p.line(x + 2, y + 2, x + 6, y, c)
      p.disc(x, y, 1, c)
      p.line(x + 1, y + 2, x - 2, y + 6, c)
      break
    case 1:
      circle(p, x, y - 2, 3, c)
      p.rect(x - 5, y + 2, 11, 1, c)
      p.rect(x, y + 1, 1, 7, c)
      break
    case 2:
      p.line(x - 4, y + 6, x + 3, y - 4, c)
      p.rect(x + 2, y - 4, 3, 2, c)
      p.line(x + 1, y - 2, x + 3, y + 6, c)
      p.rect(x - 4, y + 1, 6, 1, c)
      break
    default:
      for (let j = 0; j < 3; j++) {
        p.line(x - 4, y + j * 3, x - 1, y + j * 3 - 2, c)
        p.line(x - 1, y + j * 3 - 2, x + 4, y + j * 3, c)
      }
  }
}
export function column(p: Pixels, x: number, width: number, base: number, far = false) {
  const r = rng(x + 29),
    hi = far ? '#653038' : '#a45434',
    lit = far ? '#4d2730' : '#6f392c',
    tone = far ? '#311c29' : '#35202a',
    dark = far ? '#241624' : '#100d17',
    core = far ? '#211522' : '#1d131c'
  const w = Math.floor(width / 2)
  for (let i = -w; i < w; i++) {
    const k = i / w
    const c =
      k < -0.87
        ? blend(tone, lit, 0.36)
        : k < 0.3
          ? blend(dark, core, 0.5 + 0.48 * Math.sin(i * 0.56))
          : k < 0.86
            ? blend(core, tone, k)
            : blend(tone, lit, (k - 0.86) * 5)
    p.rect(x + i, 0, 1, base, c)
  }
  for (let i = 0; i < width * 6; i++) {
    const xx = x - w + r() * width,
      y = r() * base
    p.rect(xx, y, 1 + r() * 2, 1 + r() * 7, r() < 0.64 ? dark : tone)
  }
  for (const a of [x - w + 5, x + w - 7, x + Math.round(w * 0.37)]) {
    p.rect(a, 10, 1, base - 20, dark)
    p.rect(a + 1, 10, 1, base - 20, tone)
  }
  if (!far) {
    for (let i = 0; i < 10; i++) {
      relief(p, x + 4, 62 + i * 17, i, '#53302a')
      relief(p, x + 4, 61 + i * 17, i, '#271822')
      relief(p, x - 12, 64 + i * 17, i + 2, '#39212a')
    }
    for (let j = 0; j < 5; j++) {
      let u = x + w - 2,
        v = 40 + r() * 190
      for (let i = 0; i < 6; i++) {
        const a = u - r() * 6,
          b = v + r() * 10 - 2
        p.line(u, v + 1, a, b + 1, tone)
        p.line(u, v, a, b, ink)
        u = a
        v = b
      }
    }
  }
  function band(y: number, ex: number, h: number) {
    const a = w + ex
    p.rect(x - a, y, a * 2, h, dark)
    p.rect(x - a, y, a * 2, 1, lit)
    p.rect(x - a, y + 1, a * 2 - 1, 1, tone)
    p.rect(x + a - 9, y, 9, 1, hi)
    p.rect(x - a + 1, y + 3, a * 2 - 3, h - 4, core)
    for (let i = 0; i < a; i++)
      p.rect(x - a + r() * a * 2, y + 1 + r() * (h - 1), r() * 4, 1, r() > 0.48 ? tone : dark)
  }
  for (let j = 0; j < 4; j++) {
    band(30 - j * 9, 2 + j * 6, 9)
    band(base - 34 + j * 9, 2 + j * 5, 9)
  }
  for (const y of [39, base - 50]) {
    band(y, 2, 14)
    for (let i = -w + 1; i < w - 3; i += 6) {
      p.line(x + i, y + 4, x + i + 3, y + 10, lit)
      p.line(x + i + 3, y + 10, x + i + 6, y + 4, tone)
    }
  }
}
export function flag(frame: number) {
  const p = new Pixels(64, 144),
    r = rng(6)
  const tears = Array.from({ length: 40 }, (_, i) =>
    Math.floor(
      114 + Math.sin(i * 0.45) * 7 + Math.cos(i * 0.62) * 3 + r() * 10 + (i === 20 ? 9 : 0),
    ),
  )
  for (let y = 0; y < 138; y++) {
    const off = Math.round(11 + Math.sin((frame * Math.PI) / 8 - y * 0.042) * y * 0.068)
    for (let x = 0; x < 40; x++) {
      if (y > tears[x] || (x % 11 === 3 && y > 94 + r() * 18) || (y > 60 && r() < 0.009)) continue
      let c = blend('#350e1d', '#9a2527', 0.5 + 0.3 * Math.sin(x * 0.48 + y * 0.04) + r() * 0.14)
      if (x === 2 || x === 37 || y === 8 || y === 13 || y === 97 - Math.abs(20 - x)) c = '#a45a2c'
      const a = x - 20,
        b = y - 53
      if (
        Math.abs(Math.hypot(a, b) - 7) < 0.85 ||
        (Math.abs(a) < 1 && b >= 7 && b < 24) ||
        (Math.abs(a) < 10 && b === 10) ||
        (Math.abs(a) > 7 &&
          Math.abs(a) < 17 &&
          b >= -6 &&
          b < 4 &&
          (b + Math.floor(Math.abs(a) / 3)) % 3 === 0)
      )
        c = '#d98c3f'
      p.dot(x + off, y, c)
    }
  }
  return p
}
export function banner(s: Phaser.Scene, x: number, y: number, ratio: number) {
  if (!s.textures.exists('silk0')) for (let i = 0; i < 16; i++) flag(i).save(s, 'silk' + i)
  const a = image(s, x, y, 'silk0').setOrigin(0.5, 0).setScrollFactor(ratio, 0).setDepth(-6)
  s.time.addEvent({
    delay: 108,
    loop: true,
    callback: () => a.setTexture('silk' + (Math.floor(s.time.now / 108 + x) % 16)),
  })
  return a
}
export function scenery(s: Phaser.Scene, id: number) {
  const key = 'scenery' + id
  if (!s.textures.exists(key)) {
    sky(id).save(s, key)
    const far = new Pixels(1280, H),
      near = new Pixels(2220, H),
      r = rng(66)
    skyline(far, id)
    if (id === 3) {
      for (let i = 0; i < 8; i++) {
        const x = 100 + i * 178
        column(far, x, 29, 275, true)
        far.rect(x - 72, 0, 144, 13, '#251421')
        far.rect(x - 51, 13, 102, 4, '#4b2530')
      }
      for (let i = 0; i < 8; i++) {
        const x = 31 + 372 * i
        column(near, x, 65, 279)
        for (const dir of [-1, 1])
          for (let j = 0; j < 13; j++) {
            const width = 95 - j * 5
            near.rect(
              x + (dir < 0 ? -width : 0),
              j * 3,
              width,
              3,
              j % 4 === 2 ? '#35202a' : '#120d17',
            )
          }
        for (let j = 0; j < 32; j++) {
          const u = x + Math.floor(r() * 90 - 45)
          near.rect(u, 0, 1, Math.floor(r() * 50), '#180f19')
        }
      }
      for (let x = 0; x < near.w; x++) {
        const y = 267 + Math.sin(x * 0.036) * 7 + r() * 4
        near.rect(x, y, 1, 100, shade)
      }
      for (let i = 0; i < 400; i++) {
        const x = r() * near.w,
          y = 256 + r() * 25
        near.rect(x, y, 4 + r() * 15, 25, '#1b111c')
      }
    }
    if (id === 2) {
      for (let i = 0; i < 14; i++) {
        const x = i * 170,
          y = Math.round(28 + r() * 150),
          c = blend(ink, levels[id].sky[1], 0.23)
        near.poly([x - 48, 360, x - 15, y + 40, x, y, x + 52, y, x + 86, 360], c)
        for (let j = 0; j < 120; j++) {
          const v = y + r() * (360 - y)
          near.rect(x + r() * 53, v, r() * 21, 1 + r() * 3, blend(c, ink, r() * 0.6))
        }
        near.rect(x, y, 52, 1, levels[id].sky[1])
      }
    }
    far.save(s, key + '-far')
    near.save(s, key + '-near')
  }
  for (const [i, k] of [0, 0.22, 0.67].entries())
    image(s, 0, 0, key + ['', '-far', '-near'][i])
      .setOrigin(0)
      .setScrollFactor(k, 0)
      .setDepth(i - 10)
  if (id === 3) for (let i = 0; i < 7; i++) banner(s, 63 + i * 186, 0, 0.67)
}
export function terrain(
  s: Phaser.Scene,
  id: number,
  x: number,
  w: number,
  h: number,
  weak = false,
) {
  const key = `tile-${id}-${x}`
  if (s.textures.exists(key)) {
    if (!weak)
      image(s, x, levels[id].floors.find((v) => v[0] === x)![1], key + '-rubble')
        .setOrigin(0, 1)
        .setDepth(3)
    return key
  }
  const p = new Pixels(w * 2, h * 2),
    r = rng(x + 102),
    edge = weak ? '#ffb95c' : ['#5e5a56', '#9e734c', '#a29abe', '#9e734c', '#9eccce'][id],
    rock = ['#1e1b20', '#36261d', '#363049', '#2e221e', '#234258'][id]
  const crack = id === 3 ? '#120d0c' : id === 1 ? '#17110e' : ink
  p.rect(0, 0, p.w, p.h, crack)
  for (let y = 0; y < p.h;) {
    const height = y === 0 ? 15 : Math.floor(14 + r() * 13)
    for (let i = y ? Math.floor(-r() * 26) : 0; i < p.w;) {
      const size = Math.floor(22 + r() * 40),
        end = Math.min(p.w - 1, i + size - 1),
        a = y + Math.floor(r() * 2),
        b = y + height - 1,
        u = Math.floor(r() * 5),
        color = y ? blend(rock, ink, 0.63 + r() * 0.2) : blend(rock, umber, r() * 0.38)
      p.poly(
        [i, a + u, i + u + 1, a, end - 3, a, end, a + 3, end - 1, b - 2, end - 6, b, i + 2, b - 2],
        color,
      )
      p.line(i + u + 1, a, end - 3, a, y ? blend(color, rock, 0.19) : edge)
      p.line(i + u, a + 1, end - 2, a + 1, y ? color : blend(edge, rock, 0.4))
      p.line(i, a + u, i + u, a, y ? umber : edge)
      p.line(i + 1, b - 3, end - 4, b - 2, shade)
      if (!y) {
        p.rect(i + 4, 4, size - 7, 2, blend(edge, rock, 0.65))
        p.rect(i + 4, 7, size - 8, 2, umber)
      }
      for (let j = 0; j < size * 0.38; j++) {
        const xx = i + r() * (size - 4),
          yy = a + r() * (height - 1)
        p.rect(
          xx,
          yy,
          1 + r() * 3,
          1,
          r() < 0.6 ? blend(color, ink, 0.51) : blend(color, edge, y ? 0.07 : 0.31),
        )
      }
      if (weak || r() > 0.35) {
        let u = i + size * 0.5,
          v = a
        for (let j = 0; j < 4; j++) {
          const m = u + r() * 9 - 5,
            n = v + height * 0.24
          p.line(u + 1, v, m + 1, n, blend(color, edge, 0.19))
          p.line(u, v, m, n, crack)
          u = m
          v = n
        }
      }
      i += size
    }
    y += height
  }
  if (id === 0)
    for (let i = 0; i < w / 3; i++) {
      const u = r() * p.w
      p.rect(u, 1 + r() * 3, r() * 16, 1, '#8f856b')
      p.rect(u, 6 + r() * 5, 1 + r() * 4, r() ** 3 * 17, '#1d2e26')
      p.rect(u, 12 + r() * 23, r() * 9, 1, '#283030')
    }
  if (id === 1) {
    // Thin, broken sediment bands and vertical faults under the rim.
    for (let i = 0; i < p.w * 0.68; i++) {
      const u = r() * p.w,
        v = 2 + r() ** 2 * p.h
      p.rect(u, v, 2 + r() * 23, 1 + r() * 2, v < 10 ? '#bd895452' : '#69422a45')
    }
    for (let i = 7; i < p.w; i += 13 + Math.floor(r() * 33)) {
      const u = i + Math.floor(r() * 14 - 7)
      p.poly([i, 0, u + 3, 12, u, 17, u + 9, 43, u - 4, 17, u, 11], crack)
      p.line(i + 1, 1, u + 4, 11, edge)
    }
  }
  if (s.textures.exists('sheet-tiles')) {
    const sheet = s.textures.get('sheet-tiles')
    for (let i = 0; i < p.w; i += 64) {
      const f = sheet.get(sheet.has(String(weak ? 5 : id)) ? (weak ? 5 : id) : 0)
      p.c.drawImage(f.source.image as HTMLImageElement, f.cutX, f.cutY, 64, 24, i, 0, 64, 24)
    }
  }
  if (!weak) {
    const rubble = new Pixels(p.w, 16)
    for (let i = 0; i < w / 4; i++) {
      const a = Math.floor(r() * p.w),
        h = Math.floor(2 + r() ** 4 * 9),
        m = h + Math.floor(r() * 7)
      rubble.poly([a - m, 16, a - 3, 16 - h, a + 2, 16 - h, a + m, 16], r() < 0.6 ? shade : umber)
      rubble.line(a - 3, 16 - h, a + 2, 16 - h, rock)
      rubble.line(a + 2, 16 - h, a + m, 15, blend(rock, edge, 0.25))
    }
    image(s, x, levels[id].floors.find((v) => v[0] === x)![1], rubble.save(s, key + '-rubble'))
      .setOrigin(0, 1)
      .setDepth(3)
  }
  return p.save(s, key)
}
function brazier() {
  const p = new Pixels(64, 64),
    r = rng(151)
  for (let y = 0; y < 64; y++) {
    const width =
      y < 12 ? 22 - Math.floor(y * 0.97) : y < 17 ? 9 : y < 43 ? 6 : y < 49 ? 9 : y < 58 ? 14 : 19
    for (let i = -width; i <= width; i++) {
      const f = Math.sin((i / width) * 4) * 0.18 + r() * 0.08 + (y < 16 ? 0.36 : 0.17)
      p.dot(32 + i, y, blend('#1a1119', '#eb9a45', f))
    }
    if ([0, 3, 11, 17, 42, 49, 54, 59].includes(y)) {
      p.rect(31 - width, y, 2 * width + 3, 1, y < 13 ? '#ffce65' : '#b16b36')
      p.rect(31 - width, y + 1, 2 * width + 3, 1, '#452127')
    }
  }
  for (let i = 0; i < 7; i++) p.line(15 + i * 5, 4, 20 + i * 4, 9, '#4c221e')
  relief(p, 32, 30, 1, '#b87439')
  return p
}
function flame(frame: number) {
  const p = new Pixels(56, 57),
    r = rng(frame * 2 + 41)
  for (let i = 0; i < 17; i++) {
    const x = 10 + r() * 36,
      h = Math.round(9 + r() * 31 - Math.abs(x - 28) * 0.51),
      dx = Math.sin(i + frame) * 6
    for (let j = 0; j < h; j++) {
      const w = (1 - j / h) * 7
      p.rect(x - w * 0.5 + dx * Math.sin(j / 9), 55 - j, w, 1, j / h > 0.56 ? '#d63f12' : '#fc7618')
    }
  }
  for (let i = 0; i < 12; i++) {
    const x = 13 + r() * 29,
      h = 9 + r() * 19
    for (let j = 0; j < h; j++)
      p.rect(
        x + Math.sin(j / 4) * 2,
        56 - j,
        6 - (j / h) * 6,
        1,
        j > h * 0.65 ? '#ffb81c' : '#fff590',
      )
  }
  for (let i = 0; i < 8; i++) p.rect(9 + r() * 37, 3 + r() * 30, 1, 2, gold)
  return p
}
export function torch(s: Phaser.Scene, x: number, y: number, large = false) {
  if (!s.textures.exists('lamp')) {
    brazier().save(s, 'lamp')
    const light = new Pixels(220, 220)
    radial(light, 110, 110, 110, [
      [0, '#ffe68bbb'],
      [0.13, '#e8a84893'],
      [0.37, '#f5682255'],
      [0.72, '#c849131a'],
      [1, '#9c3c1400'],
    ])
    light.save(s, 'warm')
    for (let i = 0; i < 10; i++) flame(i).save(s, 'fire' + i)
  }
  const k = large ? 1.5 : 1
  image(s, x, y, 'lamp')
    .setOrigin(0.5, 1)
    .setScale(k / 2)
    .setDepth(2)
  const fire = image(s, x, y - 31 * k, 'fire0')
    .setOrigin(0.5, 1)
    .setScale(k / 2)
    .setDepth(3)
  const light = image(s, x, y - 36 * k, 'warm')
    .setBlendMode(Phaser.BlendModes.ADD)
    .setDepth(6)
  s.time.addEvent({
    delay: 93,
    loop: true,
    callback: () => {
      fire.setTexture('fire' + Math.floor(Math.random() * 10))
      light.setAlpha(0.72 + Math.random() * 0.25).setScale(k * (0.46 + Math.random() * 0.07))
    },
  })
  for (let i = 0; i < 7; i++) {
    const o = s.add
      .rectangle(x - 5 + Math.random() * 10, y - 37 * k, 0.5 + (i % 2) * 0.5, 1, 0xffb53b)
      .setDepth(7)
      .setBlendMode(Phaser.BlendModes.ADD)
    s.tweens.add({
      targets: o,
      x: x - 9 + Math.random() * 18,
      y: y - (53 + Math.random() * 30) * k,
      alpha: 0,
      duration: 850 + Math.random() * 950,
      delay: i * 120,
      repeat: -1,
    })
  }
}
