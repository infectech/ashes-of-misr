import Phaser from 'phaser'
import { Pixels, blend, rng } from './Pixels'
import { W, H, density, ink } from '../config'
export function camera(s: Phaser.Scene) {
  return s.cameras.main.setOrigin(0, 0).setZoom(density).setScroll(0, 0)
}
export function image(s: Phaser.Scene, x: number, y: number, key: string) {
  return s.add.image(x, y, key).setScale(1 / density)
}
export function radial(p: Pixels, x: number, y: number, size: number, stops: [number, string][]) {
  const g = p.c.createRadialGradient(x, y, 0, x, y, size)
  for (const [i, c] of stops) g.addColorStop(i, c)
  p.c.fillStyle = g
  p.c.fillRect(x - size, y - size, size * 2, size * 2)
}
export function vignette(s: Phaser.Scene) {
  if (!s.textures.exists('corners')) {
    const p = new Pixels(W, H)
    p.c.scale(1, H / W)
    radial(p, 320, 320, 459, [
      [0, '#09071200'],
      [0.44, '#09071204'],
      [0.74, '#0906103f'],
      [1, '#06030dc7'],
    ])
    p.save(s, 'corners')
  }
  image(s, 0, 0, 'corners').setOrigin(0).setScrollFactor(0).setDepth(70)
}
export function circle(p: Pixels, x: number, y: number, r: number, c: string) {
  for (let i = 0; i < r * 8; i++) {
    const a = (i * Math.PI) / (r * 4)
    p.dot(x + Math.cos(a) * r, y + Math.sin(a) * r, c)
  }
}
export const bronze = ['#2c1920', '#623526', '#a16634', '#d89b4f', '#ffe1a0']
export function jewel(p: Pixels, x: number, y: number, r: number, c = bronze) {
  for (let k = r; k > 0; k--) {
    const col = c[Math.min(c.length - 1, r - k)]
    p.poly([x - k, y, x, y - k, x + k + 1, y, x, y + k + 1], col)
  }
  p.dot(x, y - 1, c.at(-1)!)
}
export function wings(p: Pixels, x: number, y: number, n: number) {
  for (const d of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const l = n - j * 5
      const dy = y + j * 2
      p.line(x + 6 * d, dy, x + l * d, dy - 5, bronze[1])
      p.line(x + 7 * d, dy - 1, x + l * d, dy - 6, bronze[j === 0 ? 4 : j < 3 ? 3 : 2])
      p.dot(x + (l - 1) * d, dy - 5, bronze[4])
    }
  }
  p.disc(x, y + 3, 10, ink)
  circle(p, x, y + 3, 9, bronze[2])
  circle(p, x, y + 3, 7, bronze[4])
  p.disc(x, y + 3, 5, '#843321')
  p.disc(x, y + 2, 4, '#dd7328')
  p.disc(x, y + 1, 3, '#ffca65')
  p.dot(x - 1, y, '#fff7d8')
}
// Rasterize the outlines once, then quantize the mask, bevel, and weather at 1:1.
export function type(
  t: string,
  size: number,
  gap: number,
  top: string,
  bottom = top,
  bold = false,
  carve = false,
) {
  const scratch = new Pixels(1, 1)
  const font = `${bold ? 'bold ' : ''}${size}px Georgia, 'Times New Roman', serif`
  scratch.c.font = font
  const chars = [...t.toUpperCase()]
  const widths = chars.map((ch) => Math.ceil(scratch.c.measureText(ch).width))
  const w = widths.reduce((a, b) => a + b, 0) + gap * (chars.length - 1) + 8
  const mask = new Pixels(w, size + 12)
  mask.c.fillStyle = '#fff'
  mask.c.font = font
  mask.c.textBaseline = 'alphabetic'
  let x = 4
  chars.forEach((c, i) => {
    mask.c.fillText(c, x, size + 1)
    x += widths[i] + gap
  })
  const data = mask.c.getImageData(0, 0, w, mask.h).data
  const filled = (x: number, y: number) => data[4 * (y * w + x) + 3] > 78
  let lo = size,
    hi = 0
  for (let i = 3; i < data.length; i += 4)
    if (data[i] > 78) {
      const y = Math.floor(i / (4 * w))
      lo = Math.min(lo, y)
      hi = Math.max(hi, y)
    }
  const p = new Pixels(w + 2, hi - lo + 7),
    r = rng(52)
  for (let j = carve ? 3 : 1; j >= 0; j--)
    for (let y = lo; y <= hi; y++)
      for (let i = 0; i < w; i++)
        if (filled(i, y)) {
          let c = blend(top, bottom, (y - lo) / (hi - lo || 1))
          if (carve) {
            if (!filled(i, y - 1) || !filled(i - 1, y)) c = '#fff2c3'
            else if (!filled(i + 1, y) || !filled(i, y + 1)) c = '#966137'
            else if (r() < 0.13) c = blend(c, '#7c442a', r() * 0.71)
          }
          p.dot(i + Math.min(j, 2), y - lo + j + 1, j === 0 ? c : j === 1 && carve ? '#5a2d20' : ink)
        }
  return p
}
export function frame(p: Pixels, x: number, y: number, w: number, h: number) {
  p.poly(
    [
      x + 6,
      y,
      x + w - 6,
      y,
      x + w,
      y + 6,
      x + w,
      y + h - 6,
      x + w - 6,
      y + h,
      x + 6,
      y + h,
      x,
      y + h - 6,
      x,
      y + 6,
    ],
    ink,
  )
  for (const d of [0, 2]) {
    const col = bronze[d ? 1 : 3]
    for (const v of [y + d, y + h - 1 - d]) p.rect(x + 6, v, w - 12, 1, col)
    for (const u of [x + d, x + w - 1 - d]) p.rect(u, y + 6, 1, h - 12, col)
  }
  for (const a of [x + 4, x + w - 5]) for (const b of [y + 4, y + h - 5]) jewel(p, a, b, 4)
}
