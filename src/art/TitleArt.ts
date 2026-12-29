import { Pixels, blend, rng } from './Pixels'
import { gold, cream } from '../config'
export function palm(p: Pixels, x: number, y: number, h: number, col: string) {
  const r = rng(x * 1000 + y)
  for (let i = 0; i < h; i++)
    p.rect(x + (i * i) / (h * 9), y - h + i, 1 + Math.floor((i * 2) / h), 1, col)
  for (let m = 0; m < 11; m++) {
    const dx = (m % 2 ? 1 : -1) * (0.14 + r() * 0.45),
      dy = r() * 0.65 - 0.35
    for (let i = 0; i < 16; i++) {
      const f = i / 16
      const a = x + dx * h * f,
        b = y - h + h * (dy * f + 0.63 * f * (f - 0.72))
      p.rect(a, b, 2, 1, col)
      p.line(a, b, a + dx * 3, b + Math.floor(r() * h * 0.16), col)
    }
  }
}
export function pyramid(p: Pixels, x: number, y: number, h: number, lit: string, dark: string) {
  p.poly([x - h - 4, y, x, y - h, x + h + 4, y], lit)
  p.poly([x - h - 4, y, x, y - h, x - 0.29 * h, y].map(Math.round), dark)
  const r = rng(x)
  for (let i = 2; i < h; i += 2) {
    const d = Math.floor(i * 0.33)
    p.rect(x - d, y - h + i, Math.floor(i * r()), 1, blend(lit, dark, 0.32))
    if (i % 6 === 0) p.rect(x - i, y - h + i, 3, 1, dark)
  }
}
export function needle(p: Pixels, x: number, y: number, h: number, b: number, a: string, c: string) {
  p.poly([x - b, y, x - b + 1, y - h + 6, x, y - h, x + b - 1, y - h + 6, x + b, y], a)
  p.poly([x, y - h, x + b - 1, y - h + 6, x + b, y, x + 1, y], c)
  for (let i = 10; i < h; i += 4) {
    p.rect(x - 1, y - h + i, 2, 1, c)
    p.dot(x, y - h + i + 1, c)
  }
  p.rect(x - b - 2, y - 3, b * 2 + 4, 3, a)
}
export function wanderer(frame: number) {
  const p = new Pixels(89, 64),
    red = '#af2025',
    deep = '#53152a',
    fire = '#f55328',
    light = '#ffae48',
    d = '#120f1c',
    b = '#382034'
  const a = Math.round(Math.sin((frame * Math.PI) / 4) * 2)
  // Staff and bindings
  p.line(13, 9, 9, 62, d)
  p.line(14, 9, 10, 62, d)
  p.line(12, 9, 8, 62, light)
  p.disc(14, 7, 4, d)
  p.disc(14, 7, 2, gold)
  p.dot(14, 6, cream)
  p.rect(12, 12, 4, 1, '#7d3424')
  p.rect(12, 14, 4, 1, light)
  p.poly(
    [23, 37, 40, 37, 43, 55, 48, 59, 48, 61, 36, 61, 32, 46, 27, 54, 27, 61, 16, 61, 16, 59, 21, 56],
    d,
  )
  p.line(23, 44, 20, 56, light)
  p.rect(21, 53, 6, 1, b)
  p.rect(35, 52, 6, 1, b)
  p.poly(
    [
      27, 17, 38, 17, 44, 34, 47, 45, 30, 43, 16, 49, 20, 35, 18, 29, 12, 31, 8, 28, 10, 25, 17, 25, 22,
      20,
    ],
    d,
  )
  p.line(11, 25, 16, 25, light)
  p.line(16, 25, 23, 19, light)
  p.line(15, 27, 19, 26, '#8f4837')
  p.line(22, 31, 17, 46, '#bd5527')
  p.line(19, 43, 30, 39, b)
  p.line(22, 33, 35, 32, '#a46937')
  p.rect(21, 32, 4, 3, gold)
  p.poly([24, 16, 21, 10, 24, 4, 30, 1, 36, 3, 39, 11, 38, 17, 29, 21], d)
  p.poly([21, 11, 24, 4, 30, 1, 36, 3, 29, 4, 25, 8, 26, 13, 24, 15], b)
  p.line(21, 10, 24, 4, light)
  p.line(24, 4, 30, 1, cream)
  p.line(30, 1, 35, 3, light)
  p.rect(22, 11, 2, 2, gold)
  p.line(25, 14, 30, 16, '#b33a23')
  p.poly(
    [
      22,
      17,
      37,
      13,
      44,
      16,
      57,
      19 + a,
      67,
      17 + a,
      85,
      20 - a,
      72,
      20,
      61,
      23 + a,
      78,
      26 - a,
      63,
      27,
      80,
      35 + a,
      65,
      31,
      57,
      32,
      74,
      42 + a,
      60,
      38,
      63,
      42,
      53,
      38,
      57,
      47 - a,
      40,
      40,
      40,
      44,
      30,
      36,
      31,
      23,
      24,
      22,
    ],
    deep,
  )
  p.poly(
    [
      22,
      17,
      36,
      13,
      48,
      17,
      57,
      19 + a,
      69,
      17 + a,
      84,
      20 - a,
      69,
      19 + a,
      60,
      22 + a,
      47,
      21,
      59,
      26 + a,
      68,
      27,
      55,
      28 + a,
      47,
      26,
      66,
      36 + a,
      50,
      32,
      55,
      39,
      41,
      33,
      33,
      22,
      27,
      21,
    ],
    red,
  )
  p.poly([29, 17, 36, 14, 48, 18, 60, 20 + a, 47, 20, 37, 18, 48, 24, 36, 21], fire)
  p.line(23, 17, 36, 13, light)
  p.line(36, 13, 45, 16, fire)
  p.line(26, 19, 37, 17, '#761729')
  p.line(34, 24, 43, 37, '#7c1723')
  p.line(38, 23, 51, 31, fire)
  p.line(55, 20 + a, 67, 17 + a, fire)
  p.line(67, 17 + a, 80, 19 - a, fire)
  p.line(73, 30 + a, 82, 33 + a, red)
  p.rect(83, 25 + a, 4, 1, fire)
  return p
}
